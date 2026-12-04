# On drying out or getting wet

Run code when the soil becomes dry or moist.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).onSoilState(UNBdevSoil.SoilState.Dry, function () {})
```

## Parameters

* **state**: **drying out** or **getting wet**.
* **handler**: the code to run when the soil changes to that state.

## Usage notes

* Put the **set soilSensor to UNBdev.board soil moisture sensor** block in
  **on start**. This event is set up after **on start** finishes.
* The first **on soilSensor …** block starts a background check every 500 ms. You
  do not need a **forever** loop for the event to work.
* The event runs **once per change**. The sensor starts **moist**, so a probe
  in dry soil (or in air) runs the **drying out** event once at the start.
* A second **on soilSensor …** block for the same state replaces the first.

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.onSoilState(UNBdevSoil.SoilState.Dry, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Quarter))
    basic.showIcon(IconNames.Sad)
})
soilSensor.onSoilState(UNBdevSoil.SoilState.Moist, function () {
    basic.showIcon(IconNames.Happy)
})
```

## See also

**is soilSensor dry?**, **count soilSensor as dry below … % moisture**, **moisture**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
