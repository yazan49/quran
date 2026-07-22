import React from "react"
import Svg, { Circle, Path } from "react-native-svg"

const Ic_Language = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Circle
      cx="12"
      cy="12"
      r="9.5"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
    />
    <Path
      d="M2.5 12H21.5M12 2.5C14.5 5 15.75 8.36 15.75 12C15.75 15.64 14.5 18.99 12 21.5C9.5 18.99 8.25 15.64 8.25 12C8.25 8.36 9.5 5 12 2.5Z"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Ic_Language
