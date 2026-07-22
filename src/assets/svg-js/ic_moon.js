import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Moon = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M20.5 14.5C19.24 15.09 17.83 15.42 16.34 15.42C10.91 15.42 6.5 11.02 6.5 5.58C6.5 4.1 6.83 2.68 7.42 1.42C4.02 2.87 1.5 6.34 1.5 10.42C1.5 15.85 5.9 20.25 11.33 20.25C15.4 20.25 18.86 17.75 20.5 14.5Z"
      fill={props.tintColor || "#000000"}
    />
  </Svg>
)

export default Ic_Moon
