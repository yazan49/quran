import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Prev_Track = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M18 5.5V18.5C18 18.9 17.56 19.15 17.22 18.93L7.5 12.75C7.18 12.55 7.18 12.08 7.5 11.87L17.22 5.7C17.56 5.48 18 5.72 18 5.5Z"
      fill={props.tintColor || "#000000"}
    />
    <Path
      d="M5.5 5C5.77614 5 6 5.22386 6 5.5V18.5C6 18.7761 5.77614 19 5.5 19H5C4.72386 19 4.5 18.7761 4.5 18.5V5.5C4.5 5.22386 4.72386 5 5 5H5.5Z"
      fill={props.tintColor || "#000000"}
    />
  </Svg>
)

export default Ic_Prev_Track
