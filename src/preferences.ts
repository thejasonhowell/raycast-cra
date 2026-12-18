import { getPreferenceValues } from "@raycast/api";

export const newTabPreferences = getPreferenceValues<Preferences.NewTab>();
export const searchCraPreferences = getPreferenceValues<Preferences.Search>();
export const newLittleCraPreferences =
  getPreferenceValues<Preferences.NewLittleCra>();
export const NewIncognitoWindowPreferences =
  getPreferenceValues<Preferences.NewIncognitoWindow>();
