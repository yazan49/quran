import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Chevron_Down = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M6 9L12 15L18 9"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Ic_Chevron_Down
