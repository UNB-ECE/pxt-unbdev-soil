// Compile-time and pure tests for the soil moisture extension. Reading the
// sensor requires the physical probe, so only the pin routing, moisture
// conversion, and dry/moist decision are covered here. `pxt test` compiles
// this file but does not execute it; `node scripts/run-asserts.cjs` runs the
// assertions (CI does both).

control.assert(UNBdevSoil.pinFor(UNBdevSoil.Terminal.P0) == AnalogPin.P0, "Soil P0 route")
control.assert(UNBdevSoil.pinFor(UNBdevSoil.Terminal.P1) == AnalogPin.P1, "Soil P1 route")
control.assert(UNBdevSoil.pinFor(UNBdevSoil.Terminal.P2) == AnalogPin.P2, "Soil P2 route")

// Moisture: the dry (high) reading is 0 %, the wet (low) reading is 100 %.
const DRY = UNBdevSoil.DEFAULT_DRY_READING
const WET = UNBdevSoil.DEFAULT_WET_READING
control.assert(UNBdevSoil.moistureFromReading(DRY, DRY, WET) == 0, "Soil dry is 0 %")
control.assert(UNBdevSoil.moistureFromReading(WET, DRY, WET) == 100, "Soil wet is 100 %")
control.assert(UNBdevSoil.moistureFromReading(600, DRY, WET) == 50, "Soil half")
control.assert(UNBdevSoil.moistureFromReading(700, DRY, WET) == 25, "Soil quarter")
control.assert(UNBdevSoil.moistureFromReading(1023, DRY, WET) == 0, "Soil drier than air clamps to 0")
control.assert(UNBdevSoil.moistureFromReading(0, DRY, WET) == 100, "Soil wetter than water clamps to 100")
control.assert(UNBdevSoil.moistureFromReading(598, DRY, WET) == 51, "Soil rounds up")
control.assert(UNBdevSoil.moistureFromReading(603, DRY, WET) == 49, "Soil rounds down")
// A probe that reads higher when wet still maps dry to 0 % and wet to 100 %.
control.assert(UNBdevSoil.moistureFromReading(300, 300, 700) == 0, "Soil rising probe dry")
control.assert(UNBdevSoil.moistureFromReading(700, 300, 700) == 100, "Soil rising probe wet")
// Equal calibration readings must not divide by zero.
control.assert(UNBdevSoil.moistureFromReading(500, 500, 500) == 0, "Soil equal calibration")

// Dry/moist: dry below the threshold, moist again only at threshold + HYSTERESIS.
const T = UNBdevSoil.DEFAULT_DRY_THRESHOLD
const H = UNBdevSoil.HYSTERESIS
control.assert(!UNBdevSoil.nextDryState(false, T, T), "Soil at threshold stays moist")
control.assert(UNBdevSoil.nextDryState(false, T - 1, T), "Soil below threshold is dry")
control.assert(UNBdevSoil.nextDryState(true, T, T), "Soil at threshold stays dry")
control.assert(UNBdevSoil.nextDryState(true, T + H - 1, T), "Soil inside band stays dry")
control.assert(!UNBdevSoil.nextDryState(true, T + H, T), "Soil at band edge is moist")
// Threshold 0 never reads dry; threshold 100 is always dry.
control.assert(!UNBdevSoil.nextDryState(false, 0, 0), "Soil threshold 0 never dry")
control.assert(UNBdevSoil.nextDryState(false, 99, 100), "Soil threshold 100 dry")
control.assert(UNBdevSoil.nextDryState(true, 100, 100), "Soil threshold 100 stays dry")

// A noisy moisture signal around the threshold changes state only twice.
const noisy = [40, 29, 31, 28, 33, 30, 34, 35, 31, 30]
let dry = false
let changes = 0
for (const m of noisy) {
    const next = UNBdevSoil.nextDryState(dry, m, T)
    if (next != dry) changes++
    dry = next
}
control.assert(changes == 2, "Soil noisy signal changes twice")
control.assert(!dry, "Soil noisy signal ends moist")

// Compile the public API without performing hardware I/O.
if (false) {
    const soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
    soilSensor.calibrate(800, 400)
    soilSensor.setThreshold(30)
    soilSensor.setSamples(5)
    soilSensor.onSoilState(UNBdevSoil.SoilState.Dry, function () {
        basic.showIcon(IconNames.Sad)
    })
    soilSensor.onSoilState(UNBdevSoil.SoilState.Moist, function () {
        basic.showIcon(IconNames.Happy)
    })
    const raw = soilSensor.reading()
    const moisture = soilSensor.moisture()
    if (soilSensor.isDry()) basic.showNumber(raw + moisture)
}
