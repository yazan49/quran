import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_History = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M12 8V12L14.5 14.5"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4 4V9H9"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4.51 15C5.15839 16.8404 6.38734 18.4202 8.01166 19.4972C9.63598 20.5742 11.5677 21.0901 13.5083 20.9645C15.4489 20.8389 17.2977 20.0788 18.7699 18.7995C20.2421 17.5202 21.2589 15.7913 21.6673 13.8834C22.0757 11.9755 21.8536 9.98595 21.0333 8.21538C20.2129 6.44481 18.8378 4.98921 17.1179 4.06909C15.3979 3.14898 13.4249 2.81452 11.4995 3.11605C9.57411 3.41759 7.79762 4.33862 6.44 5.74"
      stroke={props.tintColor || "#000000"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Ic_History
