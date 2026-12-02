# On becomes dry or moist

Run code when the soil becomes dry or moist.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).onSoilState(UNBdevSoil.SoilState.Dry, function () {})
```

## Parameters

* **state**: **dry** or **moist**.
* **handler**: the code to run when the soil changes to that state.

## Usage notes

* Put the **set soilSensor to UNBdev.board soil moisture sensor** block in
  **on start**. This event is set up after **on start** finishes.
* The first **on becomes** block starts a background check every 500 ms. You
  do not need a **forever** loop for the event to work.
* The event runs **once per change**. The sensor starts **moist**, so a probe
  in dry soil (or in air) runs the **dry** event once at the start.
* A second **on becomes** block for the same state replaces the first.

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

**is dry**, **set dry threshold**, **moisture**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
