// @ts-nocheck
const prettier = require('prettier/standalone');
const plugins = [
  require('prettier/parser-babel'),
  require('prettier/parser-flow'),
  require('prettier/plugins/estree'),
];

const capitalizeFLetter = str => str.charAt(0).toUpperCase() + str.slice(1);
const cleanUpRegex = [
  /<\?xml(.|\n)*?>/gs,
  /<(title|desc)>(.|\n)*?<\/(title|desc)>/gs,
  /<!--(.|\n)*?-->/gs,
  /<!DOCTYPE(.|\n)*?>/gs,
];
const getColors = image => [
  ...new Set(
    (image.match(/(\"|\')#([0-9a-fA-F]{3,6})(\"|\')/g) || []).map(item =>
      item.replace(/(\"|\'|#)/g, '')
    )
  ),
];

const convertCompoundProps = str => {
  str = str.replace(
    /<(Use|use)(.*?)([A-Za-z]*?):([A-Za-z]*?)="(.*?)"(.*?)>/gis,
    match => match.replace('xlink:href', 'href')
  );

  str = str.replace(/<(Svg|svg)(.*?)>/gis, match =>
    match
      .replace(/width="(.*?)"/gi, 'width="1em"')
      .replace(/height="(.*?)"/gi, 'height="1em"')
      .replace('>', ' {...props} fill="transparent" tintColor={null}>')
  );

  str = str.replace(
    /([A-Z]*)\-([A-Z]*)=/gi,
    (match, p1, p2) => `${p1}${capitalizeFLetter(p2)}=`
  );

  (str.match(/([A-Za-z]*?):([A-Za-z]*?)="(.*?)"/gi) || [])
    .map(item => {
      let [key, value] = item.split('="');
      let [obj, prop] = key.split(':');
      value = value.slice(0, -1);
      if (obj == 'xlink') {
        prop = 'href';
      }
      if (prop == 'href') {
        prop = 'uri';
      }
      return [item, `${obj}={{${prop}: "${value}"}}`];
    })
    .forEach(item => {
      str = str.replace(item[0], item[1]);
    });
  return str;
};
const convertSVGTags = (svgData, newName = '') => {
  cleanUpRegex.forEach(regex => {
    svgData = svgData.replace(regex, '');
  });

  let tags = [...new Set(svgData.match(/<([A-Za-z]*)/g))]
    .map(itm => itm.replace('</', '').replace('>', '').replace('<', ''))
    .filter(itm => itm.trim().length > 0);
  tags.forEach(itm => {
    svgData = svgData
      .replace(new RegExp(`<${itm}`, 'gs'), `<${capitalizeFLetter(itm)}`)
      .replace(new RegExp(`</${itm}`, 'gs'), `</${capitalizeFLetter(itm)}`);
  });
  tags = tags.filter(itm => itm != 'svg').map(item => capitalizeFLetter(item));
  return `import React from "react";
  import Svg, { ${tags.join(', ')} } from "react-native-svg";

  const ${newName} = props => (
    ${svgData}
  );

  export default ${newName};
`;
};
const convertColors = (svgData, name = null) => {
  const colors = getColors(svgData);
  if (colors.length == 0 && name) {
    console.log(`Missing Color : ${name}`);
  } else if (colors.length == 1) {
    if (name) {
      console.log(`Icon : ${name}`);
    }
    colors.forEach(pat => {
      svgData = svgData
        .split(`="#${pat}"`)
        .join(`={props.tintColor || "#${pat}"}`);
    });
  }
  return svgData;
};

const convertSVG = (data, oldName, newName) =>
  prettier.format(
    convertColors(convertCompoundProps(convertSVGTags(data, newName)), oldName),
    { semi: false, parser: 'babel-flow', plugins }
  );

const fs = require('fs');

const rootPath = 'src/assets/svg';
const convertName = s =>
  s
    .replace(/_/g, ' ')
    .replace(/-/g, ' ')
    .replace(/(\w)(\w*)/g, (g0, g1, g2) => g1.toUpperCase() + g2.toLowerCase())
    .replace(/\s\s+/g, ' ')
    .replace(/ /g, '_');

const isDir = path => {
  try {
    return fs.lstatSync(path).isDirectory();
  } catch {
    return false;
  }
};

const readFilesList = async path => {
  const nameList = [];

  for (const item1 of fs
    .readdirSync(path)
    .filter(item => item.includes('.svg'))) {
    const svgCode = fs.readFileSync(`${path}/${item1}`, 'utf8');
    const oldName = item1.replace('.svg', '');
    const newName = convertName(oldName);

    fs.writeFileSync(
      `./src/assets/svg-js/${oldName}.js`,
      await convertSVG(svgCode, oldName, newName)
    );
    nameList.push({ oldName, newName, svgCode });
  }
  return nameList;
};

const readFile = async path => {
  let nameList = [];
  const filesList = fs.readdirSync(path).filter(item => isDir(`${path}/${item}`));

  for (const file of filesList) {
    nameList = [...nameList, ...(await readFilesList(`${path}/${file}`))];
  }

  const typeDef = `export type Attribute = ${nameList
    .map((item) => `"${item.oldName}"`)
    .join(" | ")};\n`;
  const indexData = `
import React from 'react';

interface SvgComponent {
  default: React.FC;
}

${typeDef}

export const svgList : { [key in Attribute]: SvgComponent['default'] } = {
  ${nameList
    .map(
      (item) =>
        `${item.oldName}: require("./svg-js/${item.oldName}.js").default`
    )
    .join(',\n  ')}
};
`;

  fs.writeFileSync('./src/assets/svgr.ts', indexData);

  console.log(`Converted (${nameList.length}) Files`);
};
readFile(rootPath);
