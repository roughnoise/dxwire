import { DX7Voice } from "@roughnoise/midiwire"
import { flush } from "solid-js"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { saveBanks } from "./storage.js"
import { createVoice } from "./Voice.js"

vi.mock("./storage.js", () => ({
  loadBanks: vi.fn(() => null),
  saveBanks: vi.fn(),
  loadSettings: vi.fn(() => ({ showADSR: true, showValueInputs: true })),
  saveSettings: vi.fn(),
}))

/**
 * Creates a complete voice JSON object suitable for midiwire.
 * @returns {Object} Voice JSON
 */
function createVoiceJSON() {
  const json = DX7Voice.createDefault().toJSON()
  json.name = "TEST VOICE"
  json.global = {
    algorithm: 5,
    feedback: 3,
    oscKeySync: true,
    pitchModSens: 4,
    transpose: -2,
  }
  json.lfo = {
    speed: 40,
    delay: 10,
    pmDepth: 20,
    amDepth: 30,
    keySync: true,
    wave: "SINE",
  }
  json.pitchEG = {
    rates: [90, 80, 70, 60],
    levels: [40, 30, 20, 10],
  }
  json.operators[0] = {
    id: 1,
    osc: {
      detune: 5,
      freq: { coarse: 7, fine: 12, mode: "RATIO" },
    },
    eg: {
      rates: [95, 85, 75, 65],
      levels: [99, 80, 70, 10],
    },
    key: {
      velocity: 6,
      scaling: 4,
      breakPoint: "C3",
    },
    output: {
      level: 80,
      ampModSens: 2,
    },
    scale: {
      left: { depth: 30, curve: "+EX" },
      right: { depth: 25, curve: "-EX" },
    },
  }
  return json
}

/**
 * Encodes voice JSON as a DX7 single-voice SysEx file.
 * @param {Object} json - Voice JSON
 * @param {string} filename - File name
 * @returns {File} Single-voice .syx file
 */
function createDumpFile(json, filename) {
  const bytes = DX7Voice.fromJSON(json).toSysEx()
  return new File([bytes], filename, { type: "application/octet-stream" })
}

describe("loadDumpFromFile", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("loads a DX7 single-voice dump into the editor without modifying the bank", async () => {
    const voice = createVoice()
    const originalBankNames = voice.getBankVoiceNames()
    const file = createDumpFile(createVoiceJSON(), "ignored-filename.syx")

    const result = await voice.loadDumpFromFile(file)
    flush()

    expect(result).toEqual({ isBank: false, voiceCount: 1, fileType: "syx" })
    expect(voice.toJSON()).toEqual(
      expect.objectContaining({
        name: "TEST VOICE",
        global: {
          algorithm: 5,
          feedback: 3,
          oscKeySync: true,
          pitchModSens: 4,
          transpose: -2,
          ampModSens: 0,
          egBiasSens: 0,
        },
        lfo: {
          speed: 40,
          delay: 10,
          pmDepth: 20,
          amDepth: 30,
          keySync: true,
          wave: "SINE",
        },
        pitchEG: {
          rates: [90, 80, 70, 60],
          levels: [40, 30, 20, 10],
        },
      }),
    )
    expect(voice.toJSON().operators[0]).toEqual({
      id: 1,
      osc: {
        detune: 5,
        freq: { coarse: 7, fine: 12, mode: "RATIO" },
      },
      eg: {
        rates: [95, 85, 75, 65],
        levels: [99, 80, 70, 10],
      },
      key: {
        velocity: 6,
        scaling: 4,
        breakPoint: "C3",
      },
      output: {
        level: 80,
        ampModSens: 2,
      },
      scale: {
        left: { depth: 30, curve: "+EX" },
        right: { depth: 25, curve: "-EX" },
      },
    })
    expect(voice.getBankVoiceNames()).toEqual(originalBankNames)
    expect(voice.hasUnsavedChanges[0]()).toBe(true)
    expect(saveBanks).not.toHaveBeenCalled()

    voice.replaceVoiceInBank(0)
    flush()

    expect(voice.hasUnsavedChanges[0]()).toBe(false)
    expect(voice.getBankVoiceNames()[0]).toBe("TEST VOICE")
    expect(saveBanks).toHaveBeenCalled()
  })

  it("falls back to the file name when the dump has no name", async () => {
    const json = createVoiceJSON()
    json.name = ""
    const voice = createVoice()
    const file = createDumpFile(json, "custom-beep-extra.syx")

    await voice.loadDumpFromFile(file)
    flush()

    expect(voice.global.name[0]()).toBe("custom-bee")
  })

  it("throws error for unsupported dump file type", async () => {
    const voice = createVoice()
    const invalidFile = new File(["content"], "test.txt", { type: "text/plain" })

    await expect(voice.loadDumpFromFile(invalidFile)).rejects.toThrow("Unsupported file type: .txt. Use a .syx dump")
  })

  it("rejects an invalid single-voice SysEx dump", async () => {
    const voice = createVoice()
    const invalidFile = new File([new Uint8Array(163)], "invalid.syx", { type: "application/octet-stream" })

    await expect(voice.loadDumpFromFile(invalidFile)).rejects.toThrow("Invalid VCED header")
  })
})
