import { showHUD } from "@raycast/api";
import { runAppleScript, showFailureToast } from "@raycast/utils";
export default async function Command() {
  try {
    await runAppleScript(
      'tell application "/Applications/Cra.app" to pause media',
    );
    await showHUD("Sent pause to all Cra windows");
  } catch (e) {
    await showFailureToast(e, { title: "Could not pause Cra media" });
  }
}
