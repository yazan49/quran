import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Next_Track = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M6 5.5V18.5C6 18.9 6.44 19.15 6.78 18.93L16.5 12.75C16.82 12.55 16.82 12.08 16.5 11.87L6.78 5.7C6.44 5.48 6 5.72 6 5.5Z"
      fill={props.tintColor || "#000000"}
    />
    <Path
      d="M17 5.5C17 5.22386 17.2239 5 17.5 5H18C18.2761 5 18.5 5.22386 18.5 5.5V18.5C18.5 18.7761 18.2761 19 18 19H17.5C17.2239 19 17 18.7761 17 18.5V5.5Z"
      fill={props.tintColor || "#000000"}
    />
  </Svg>
)

export default Ic_Next_Track
