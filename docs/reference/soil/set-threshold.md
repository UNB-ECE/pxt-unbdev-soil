# Set dry threshold

Set the moisture percentage below which the soil counts as dry.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).setThreshold(30)
```

## Parameters

* **threshold**: a **moisture** percentage from 0 to 100. Default **30**.
  Values outside that range are ignored.

## Usage notes

The threshold is a **percentage**, the same number **moisture** shows. It
controls **is dry** and the **on soilSensor becomes dry/moist** events.

| What happens | Change |
|---|---|
| Says dry while the soil still feels damp | **Lower** the threshold. |
| Only says dry once the soil is bone dry | **Raise** the threshold. |

Dry soil becomes moist again at **5 %** above the threshold.

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.setThreshold(40)
soilSensor.onSoilState(UNBdevSoil.SoilState.Dry, function () {
    basic.showIcon(IconNames.Sad)
})
```

## See also

**is dry**, **on soilSensor becomes dry/moist**, **moisture**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
