import React from "react"
import Svg, { Circle, Path } from "react-native-svg"

const Ic_Sun = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Circle cx="12" cy="12" r="4.5" fill={props.tintColor || "#000000"} />
    <Path
      d="M12 2V4.5M12 19.5V22M4.22 4.22L6 6M18 18L19.78 19.78M2 12H4.5M19.5 12H22M4.22 19.78L6 18M18 6L19.78 4.22"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
)

export default Ic_Sun
