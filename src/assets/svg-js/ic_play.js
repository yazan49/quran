import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Play = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M7 4.5V19.5C7 20.35 7.94 20.87 8.66 20.41L19.66 13.41C20.33 12.99 20.33 12.01 19.66 11.59L8.66 4.59C7.94 4.13 7 4.65 7 4.5Z"
      fill={props.tintColor || "#000000"}
    />
  </Svg>
)

export default Ic_Play
