
import React from 'react';

interface SvgComponent {
  default: React.FC;
}

export type Attribute = "ic_back" | "ic_bookmark" | "ic_bookmark_filled" | "ic_chevron_down" | "ic_chevron_right" | "ic_close" | "ic_history" | "ic_home" | "ic_language" | "ic_moon" | "ic_next_track" | "ic_pause" | "ic_play" | "ic_prev_track" | "ic_profile" | "ic_replay" | "ic_search" | "ic_sun";


export const svgList : { [key in Attribute]: SvgComponent['default'] } = {
  ic_back: require("./svg-js/ic_back.js").default,
  ic_bookmark: require("./svg-js/ic_bookmark.js").default,
  ic_bookmark_filled: require("./svg-js/ic_bookmark_filled.js").default,
  ic_chevron_down: require("./svg-js/ic_chevron_down.js").default,
  ic_chevron_right: require("./svg-js/ic_chevron_right.js").default,
  ic_close: require("./svg-js/ic_close.js").default,
  ic_history: require("./svg-js/ic_history.js").default,
  ic_home: require("./svg-js/ic_home.js").default,
  ic_language: require("./svg-js/ic_language.js").default,
  ic_moon: require("./svg-js/ic_moon.js").default,
  ic_next_track: require("./svg-js/ic_next_track.js").default,
  ic_pause: require("./svg-js/ic_pause.js").default,
  ic_play: require("./svg-js/ic_play.js").default,
  ic_prev_track: require("./svg-js/ic_prev_track.js").default,
  ic_profile: require("./svg-js/ic_profile.js").default,
  ic_replay: require("./svg-js/ic_replay.js").default,
  ic_search: require("./svg-js/ic_search.js").default,
  ic_sun: require("./svg-js/ic_sun.js").default
};
