import { useContext } from "react";
import { CustomTypesContext } from "../context/CustomTypesContext";

export default function useCustomTypes() {
  return useContext(CustomTypesContext);
}