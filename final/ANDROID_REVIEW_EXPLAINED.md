# Android review, explained simply

This note explains the review in everyday English. It describes the reviewer's findings; it does not mean the suggested changes have already been made.

## The short version

The reviewer likes most of the changes. They say the readings card, its date, the setup form, and the clearer buttons are improvements.

Their main concern is the new custom dropdown menus. They look consistent with the app, but may not work or look right on older Android phones. Before releasing the app, the reviewer recommends checking them on older Android WebViews and fixing the compatibility concerns below.

## Changes the reviewer says are good

- **The readings card appears before the Bible verses card.** This gives the Mass readings more visibility.
- **The readings header is a real button.** A real button works better with keyboards and Android screen readers than a regular box pretending to be a button.
- **The date stays visible while readings are closed.** This lets people see which day's readings are available.
- **The saints section has a simpler ID.** The previous ID contained spaces, which can cause problems when code tries to select it. The reviewer says the related code was updated too.
- **The Bible verses labels are clearer.**
- **The setup name field and its placeholder are easier to read.**
- **The Notifications button fits against the bottom edge of the settings panel.**
- **The readings card uses the app's theme colors.** It should change appearance with the different liturgical themes.
- **`readings.js` was not changed.** According to the review, the readings data and engine were left alone.

## Main concern: custom dropdown menus on older Android

The language and theme controls were changed from normal browser dropdowns into menus built by the app. This makes them match the app's design, but the reviewer points out a few things to check before shipping.

### 1. Older Android may not understand some color styles

The new dropdown styles use a CSS feature called `color-mix()`. New browsers understand it, but some older Android WebViews may not. If a phone does not understand a style, it can ignore that style and the menu may lose some of its background or border.

**Suggested fix:** Put a basic color style first, then the newer `color-mix()` style after it. Older browsers can use the basic color; newer ones can use the more polished color.

### 2. The Android Back button should close an open menu first

On Android, a person may press the phone's Back button while a dropdown is open. The reviewer warns that the app might navigate back or close instead of simply closing the menu.

**Suggested fix:** Make the Android Back action close an open dropdown before doing anything else.

### 3. The theme menu may be hard to use on a short screen

The reviewer noticed that the theme menu is currently set to open below its button. On a short phone screen, there may not be enough room to show all the theme choices at once, so the menu may need scrolling.

This needs to be balanced with the desired design: the menu should open below the button, but still keep all choices reachable and easy to see. The reviewer suggests considering an above-the-button position or moving the theme control higher. If the menu must always open below, a compact, scrollable menu is another option.

## Other suggestions

These are useful checks or optional improvements, not all immediate release blockers:

- **Keep dropdown setup from running twice.** If the setup code runs more than once, it could create duplicate menus. The reviewer suggests adding a guard against that.
- **Check narrow phones and every theme.** Test the dropdown at about 320 pixels wide, in dark mode, and with all six themes.
- **Check the font-size setting on a small screen.** The largest font size could make the readings header taller and push other content down.
- **Check safe areas on newer phones.** Some phones have gesture bars or display cutouts. Controls near screen edges should leave room for them.
- **Keep development files out of the Android app.** The review says to check that the `.vscode` folder is not included in the packaged app.
- **Consider the performance of visual effects on older phones.** Blur and animation can be demanding on low-cost devices, so the reviewer recommends testing them there.
- **Consider whether custom dropdowns are the right choice for Android.** A normal Android dropdown may feel more native, while the custom dropdown better matches the app's visual design.
- **Optionally load readings in advance.** Fetching or preparing readings before someone opens the card could make it feel faster. This is a polish idea, not the main concern.

## Suggested order of work

1. Test the app on an older Android phone or emulator, especially the language and theme menus.
2. Add fallback colors for browsers that do not support `color-mix()`.
3. Make the Android Back button close an open dropdown.
4. Confirm the theme menu is comfortable to use on short screens while keeping the requested below-button placement.
5. Check the remaining small-screen, safe-area, and packaging suggestions before release.

## What “blocker” means here

The reviewer calls the older-Android color issue a **blocking concern**. This means they recommend fixing or testing it before release because older phones might display the dropdown incorrectly. It does not mean the whole app is currently broken.

The other items are described as medium- or low-priority concerns, or optional ideas. They are worth checking, but the review does not say they all have to be done before every use of the app.
