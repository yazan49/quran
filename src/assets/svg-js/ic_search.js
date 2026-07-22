import React from "react"
import Svg, { Circle, Path } from "react-native-svg"

const Ic_Search = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Circle
      cx="11"
      cy="11"
      r="6.5"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
    />
    <Path
      d="M20 20L16 16"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
)

export default Ic_Search
