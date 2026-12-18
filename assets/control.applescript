on run argv
 set {op, targetID, linkText} to argv
 tell application "/Applications/Cra.app"
  if op is "little" then
   make new tab with properties {URL:linkText}
   activate
   return
  end if
  if op is "private" then
   set newWin to make new window with properties {incognito:true}
   if incognito of newWin is not true then error "Cra did not confirm private mode"
   if linkText is not "" then tell newWin to make new tab with properties {URL:linkText}
   activate
   return
  end if
  if op is "window" or (count windows) is 0 then make new window
  tell first window
   if op is "select" then
    select (first tab whose id is targetID)
   else if op is "reload" then
    reload (first tab whose id is targetID)
    return
   else if op is "close" then
    close (first tab whose id is targetID)
    return
   else
    if targetID is not "" then focus (first space whose id is targetID)
    if linkText is not "" then make new tab with properties {URL:linkText}
   end if
  end tell
  activate
 end tell
end run
