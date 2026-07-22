import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Chevron_Right = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M9 6L15 12L9 18"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Ic_Chevron_Right
