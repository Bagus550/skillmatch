import { useState, useEffect } from "react";
import { getProfile, subscribe } from "../store/profileStore";

export function useProfile() {
  const [state, setState] = useState(getProfile);
  useEffect(() => subscribe(setState), []);
  return state;
}
