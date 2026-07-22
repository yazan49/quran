import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Bookmark = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M6.5 4.5C6.5 4.22386 6.72386 4 7 4H17C17.2761 4 17.5 4.22386 17.5 4.5V19.5C17.5 19.9 17.05 20.13 16.73 19.9L12 16.5L7.27 19.9C6.95 20.13 6.5 19.9 6.5 19.5V4.5Z"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Ic_Bookmark
