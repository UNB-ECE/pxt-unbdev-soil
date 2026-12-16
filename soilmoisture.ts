/**
 * Capacitive soil moisture sensor on an UNBdev.board pin terminal.
 *
 * The sensor is the common "Capacitive Soil Moisture Sensor v1.2" probe with
 * an analog output (AOUT, VCC, GND). Unlike a resistive probe it reads LOWER
 * when the soil is wetter, so the moisture percentage maps the dry
 * (high) reading to 0 % and the wet (low) reading to 100 %.
 *
 * Power it from the board's 3.3V terminal so AOUT never goes above the
 * micro:bit pin's 3.3 V rating. The sensor is read with the micro:bit's own
 * analog input; no Click socket or routed controller transport is involved.
 *
 * The default calibration is a starting point only; physical behavior remains
 * pending verification against the board. See docs/soil-moisture.md.
 */
//% color=#6D4C41 icon="" block="UNBdev.board Soil"
//% weight=350
//% groups='["Read", "Events", "Setup"]'
namespace UNBdevSoil {
    /** UNBdev.board pins that can read an analog voltage. */
    export enum Terminal {
        //% block="P0"
        P0 = 0,
        //% block="P1"
        P1 = 1,
        //% block="P2"
        P2 = 2
    }

    /** Whether the soil is reported as dry or wet. */
    export enum SoilState {
        //% block="drying out"
        Dry = 0,
        //% block="getting wet"
        Wet = 1
    }

    /** Raw reading in air (0 % moisture), a starting point before calibration. */
    export const DEFAULT_DRY_READING = 800
    /** Raw reading in water up to the line (100 % moisture). */
    export const DEFAULT_WET_READING = 400
    /** Below this moisture percentage the soil counts as dry. */
    export const DEFAULT_DRY_THRESHOLD = 30
    /** Readings averaged per measurement, to smooth out noise. */
    export const DEFAULT_SAMPLES = 5
    /**
     * Dry soil must rise this many percent above the threshold before it
     * counts as wet again, so a reading that sits on the threshold does not
     * fire the dry and wet events over and over.
     */
    export const HYSTERESIS = 5

    const MAX_READING = 1023
    const MAX_SAMPLES = 20
    const SAMPLE_GAP_MS = 5
    const POLL_INTERVAL_MS = 500

    /** Map a pin terminal to the micro:bit analog pin. */
    //% blockHidden=true
    export function pinFor(terminal: Terminal): AnalogPin {
        if (terminal == Terminal.P0) return AnalogPin.P0
        if (terminal == Terminal.P1) return AnalogPin.P1
        return AnalogPin.P2
    }

    /**
     * Convert a raw reading to 0-100 % moisture between the dry and wet
     * calibration readings. Works whichever way round the readings are;
     * readings outside the calibration are clamped.
     */
    //% blockHidden=true
    export function moistureFromReading(reading: number, dryReading: number, wetReading: number): number {
        if (wetReading == dryReading) return 0
        const percent = Math.round((dryReading - reading) * 100 / (dryReading - wetReading))
        return Math.constrain(percent, 0, 100)
    }

    /**
     * The dry state after a new moisture percentage. Wet soil becomes dry
     * below the threshold; dry soil becomes wet only at threshold +
     * HYSTERESIS or above.
     */
    //% blockHidden=true
    export function nextDryState(wasDry: boolean, moisture: number, threshold: number): boolean {
        if (wasDry) return moisture < threshold + HYSTERESIS
        return moisture < threshold
    }

    /**
     * One capacitive soil moisture sensor on a selected UNBdev.board pin
     * terminal.
     *
     * Create it with `createSoilSensor`. The calibration and dry threshold
     * belong to this instance.
     */
    export class SoilSensor {
        private pin: AnalogPin
        private dryReading = DEFAULT_DRY_READING
        private wetReading = DEFAULT_WET_READING
        private threshold = DEFAULT_DRY_THRESHOLD
        private samples = DEFAULT_SAMPLES
        private dry = false
        private polling = false
        private onDryHandler: () => void = null
        private onWetHandler: () => void = null

        constructor(terminal: Terminal) {
            this.pin = pinFor(terminal)
        }

        /** Read the averaged raw sensor value, 0 to 1023. Wetter soil reads lower. */
        //% blockId=unbdev_soil_reading
        //% block="$this raw reading"
        //% this.shadow=variables_get this.defl=soilSensor
        //% group="Read"
        //% weight=90
        //% help=github:unbdev-soil/docs/reference/soil/reading
        reading(): number {
            let total = 0
            for (let i = 0; i < this.samples; i++) {
                if (i > 0) basic.pause(SAMPLE_GAP_MS)
                total += pins.analogReadPin(this.pin)
            }
            const value = Math.idiv(total, this.samples)
            this.updateState(moistureFromReading(value, this.dryReading, this.wetReading))
            return value
        }

        /** Read the soil moisture, 0 % (dry) to 100 % (wet). */
        //% blockId=unbdev_soil_moisture
        //% block="$this moisture (\\%)"
        //% this.shadow=variables_get this.defl=soilSensor
        //% group="Read"
        //% weight=95
        //% help=github:unbdev-soil/docs/reference/soil/moisture
        moisture(): number {
            return moistureFromReading(this.reading(), this.dryReading, this.wetReading)
        }

        /** Check whether the soil is drier than the threshold. */
        //% blockId=unbdev_soil_is_dry
        //% block="is $this dry?"
        //% this.shadow=variables_get this.defl=soilSensor
        //% group="Read"
        //% weight=80
        //% help=github:unbdev-soil/docs/reference/soil/is-dry
        isDry(): boolean {
            this.reading()
            return this.dry
        }

        /** Run code when the soil becomes dry or wet. */
        // afterOnStart: MakeCode otherwise emits event blocks before "on
        // start", so the handler would be registered on a sensor variable
        // that is still null.
        //% blockId=unbdev_soil_on_state
        //% block="on $this $state"
        //% this.shadow=variables_get this.defl=soilSensor
        //% afterOnStart=true
        //% group="Events"
        //% weight=70
        //% help=github:unbdev-soil/docs/reference/soil/on-state
        onSoilState(state: SoilState, handler: () => void): void {
            if (state == SoilState.Dry) {
                this.onDryHandler = handler
            } else {
                this.onWetHandler = handler
            }
            this.startPolling()
        }

        /** Set the raw readings in air (0 %) and in water (100 %). */
        //% blockId=unbdev_soil_set_dry_and_wet_readings
        //% block="set $this dry reading to $dry and wet reading to $wet"
        //% this.shadow=variables_get this.defl=soilSensor
        //% dry.min=0 dry.max=1023 dry.defl=800
        //% wet.min=0 wet.max=1023 wet.defl=400
        //% group="Setup"
        //% weight=40
        //% help=github:unbdev-soil/docs/reference/soil/set-dry-and-wet-readings
        setDryAndWetReadings(dry: number, wet: number): void {
            if (dry < 0 || dry > MAX_READING || wet < 0 || wet > MAX_READING) return
            if (dry == wet) return
            this.dryReading = dry
            this.wetReading = wet
        }

        /** Set the moisture percentage below which the soil counts as dry. */
        //% blockId=unbdev_soil_set_threshold
        //% block="count $this as dry below $threshold \\% moisture"
        //% this.shadow=variables_get this.defl=soilSensor
        //% threshold.min=0 threshold.max=100 threshold.defl=30
        //% group="Setup"
        //% weight=30
        //% help=github:unbdev-soil/docs/reference/soil/set-threshold
        setThreshold(threshold: number): void {
            if (threshold < 0 || threshold > 100) return
            this.threshold = threshold
        }

        /** Set how many samples each reading averages. */
        //% blockId=unbdev_soil_set_smoothing
        //% block="set $this smoothing to $count readings"
        //% this.shadow=variables_get this.defl=soilSensor
        //% count.min=1 count.max=20 count.defl=5
        //% advanced=true
        //% weight=20
        //% help=github:unbdev-soil/docs/reference/soil/set-smoothing
        setSmoothing(count: number): void {
            this.samples = Math.constrain(Math.round(count), 1, MAX_SAMPLES)
        }

        // Every reading goes through here, so the events fire whether the
        // change was seen by the background poll or by a block in the
        // program.
        private updateState(moisture: number): void {
            const nowDry = nextDryState(this.dry, moisture, this.threshold)
            if (nowDry == this.dry) return
            this.dry = nowDry
            const handler = nowDry ? this.onDryHandler : this.onWetHandler
            if (handler) control.inBackground(handler)
        }

        private startPolling(): void {
            if (this.polling) return
            this.polling = true
            const sensor = this
            control.inBackground(function () {
                while (true) {
                    sensor.reading()
                    basic.pause(POLL_INTERVAL_MS)
                }
            })
        }
    }

    /** Create a soil moisture sensor on a UNBdev.board pin terminal. */
    //% blockId=unbdev_soil_create
    //% block="UNBdev.board soil moisture sensor on $terminal"
    //% terminal.defl=UNBdevSoil.Terminal.P1
    //% blockSetVariable="soilSensor"
    //% group="Read"
    //% weight=100
    //% help=github:unbdev-soil/docs/reference/soil/create
    export function createSoilSensor(terminal: Terminal): SoilSensor {
        return new SoilSensor(terminal)
    }
}
