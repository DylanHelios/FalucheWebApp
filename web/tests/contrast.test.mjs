import { readFileSync } from "node:fs"
import { test } from "node:test"
import assert from "node:assert/strict"

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8")
const controlComponents = ["button.tsx", "input.tsx", "textarea.tsx", "select.tsx", "input-group.tsx", "combobox.tsx"].map((file) =>
  readFileSync(new URL(`../src/components/ui/${file}`, import.meta.url), "utf8"),
)

function ruleDeclarations(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const pattern = new RegExp(`(?:^|[;}])\\s*${escaped}\\s*\\{([^{}]*)\\}`, "g")
  const declarations = {}

  for (const match of css.matchAll(pattern)) {
    for (const declaration of match[1].matchAll(/((?:--)?[\w-]+)\s*:\s*([^;]+)\s*;/g)) {
      declarations[declaration[1]] = declaration[2].trim()
    }
  }

  return declarations
}

const lightTokens = ruleDeclarations(":root")
const darkTokens = { ...lightTokens, ...ruleDeclarations(".dark") }

function colorFrom(value, label) {
  if (/^#[\da-f]{6}$/i.test(value ?? "")) {
    return value.slice(1).match(/../g).map((channel) => Number.parseInt(channel, 16) / 255)
  }

  const oklch = value?.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+%?)?\)$/)
  assert.ok(oklch, `${label} must be a resolved hex or oklch color; got ${value ?? "<missing>"}`)
  const [, lightness, chroma, hue] = oklch
  const angle = Number(hue) * Math.PI / 180
  const a = Number(chroma) * Math.cos(angle)
  const b = Number(chroma) * Math.sin(angle)
  const l = (Number(lightness) + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (Number(lightness) - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (Number(lightness) - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => Math.max(0, Math.min(1, channel)))
  return linear.map((channel) => channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055)
}

function luminance(hex, label) {
  const [red, green, blue] = colorFrom(hex, label).map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(foreground, background, label) {
  const foregroundLuminance = luminance(foreground, `${label} foreground`)
  const backgroundLuminance = luminance(background, `${label} background`)
  const [lighter, darker] = [foregroundLuminance, backgroundLuminance].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

function expectContrast(foreground, background, minimum, label) {
  const ratio = contrastRatio(foreground, background, label)
  assert.ok(ratio >= minimum, `${label}: ${ratio.toFixed(2)}:1 is below ${minimum}:1`)
}

test("main text token pairs meet WCAG AA contrast in the effective light and dark themes", () => {
  const textPairs = [
    ["foreground", "background"],
    ["card-foreground", "card"],
    ["popover-foreground", "popover"],
    ["primary-foreground", "primary"],
    ["secondary-foreground", "secondary"],
    ["muted-foreground", "muted"],
    ["accent-foreground", "accent"],
    ["sidebar-foreground", "sidebar"],
    ["muted-foreground", "sidebar"],
    ["sidebar-primary-foreground", "sidebar-primary"],
    ["sidebar-accent-foreground", "sidebar-accent"],
  ]

  for (const [themeName, tokens] of [["light", lightTokens], ["dark", darkTokens]]) {
    for (const [foregroundToken, backgroundToken] of textPairs) {
      expectContrast(
        tokens[`--${foregroundToken}`],
        tokens[`--${backgroundToken}`],
        4.5,
        `${themeName} ${foregroundToken} on ${backgroundToken}`,
      )
    }
  }
})

test("eyebrow text meets WCAG AA over page, card and sidebar backgrounds in both themes", () => {
  const lightEyebrow = ruleDeclarations(".eyebrow")["color"]
  const darkEyebrow = ruleDeclarations(".dark .eyebrow")["color"]

  for (const [themeName, tokens, foreground] of [
    ["light", lightTokens, lightEyebrow],
    ["dark", darkTokens, darkEyebrow],
  ]) {
    for (const backgroundToken of ["background", "card", "sidebar"]) {
      expectContrast(foreground, tokens[`--${backgroundToken}`], 4.5, `${themeName} eyebrow on ${backgroundToken}`)
    }
  }
})

test("input boundaries and focus rings meet 3:1 non-text contrast on page, card and sidebar", () => {
  for (const [themeName, tokens] of [["light", lightTokens], ["dark", darkTokens]]) {
    for (const indicatorToken of ["input", "ring"]) {
      const backgrounds = ["background", "card", "sidebar"]
      if (indicatorToken === "ring") backgrounds.push("muted")
      if (indicatorToken === "input" && themeName === "light") backgrounds.push("muted")
      for (const backgroundToken of backgrounds) {
        expectContrast(
          tokens[`--${indicatorToken}`],
          tokens[`--${backgroundToken}`],
          3,
          `${themeName} ${indicatorToken} against ${backgroundToken}`,
        )
      }
    }
  }
})

test("ribbon swatch outlines meet 3:1 non-text contrast on cards in both themes", () => {
  const lightBorder = ruleDeclarations(".ribbon-swatch")["border"]
  const darkBorder = ruleDeclarations(".dark .ribbon-swatch")["border"] ?? lightBorder

  for (const [themeName, tokens, border] of [
    ["light", lightTokens, lightBorder],
    ["dark", darkTokens, darkBorder],
  ]) {
    const parsed = border?.match(/^(\d+(?:\.\d+)?)px\s+solid\s+(?:var\((--[\w-]+)\)|(#[\da-f]{6}))$/i)
    assert.ok(parsed, `${themeName} ribbon swatch needs a solid, opaque border with an explicit width; got ${border ?? "<missing>"}`)
    assert.ok(Number(parsed[1]) > 0, `${themeName} ribbon swatch border must have positive width`)
    const color = parsed[2] ? tokens[parsed[2]] : parsed[3]
    expectContrast(color, tokens["--card"], 3, `${themeName} ribbon swatch outline against card`)
  }
})

test("dark form controls do not tint their transparent background with the border color", () => {
  for (const component of controlComponents) {
    assert.doesNotMatch(component, /dark:(?:hover:)?bg-input\//)
  }
  assert.match(controlComponents[0], /dark:hover:border-ring/)
  assert.match(controlComponents[0], /dark:aria-expanded:border-ring/)
  assert.match(controlComponents[0], /outline: "border-input /)
  assert.doesNotMatch(controlComponents[0], /outline: "border-border /)
  assert.doesNotMatch(controlComponents[5], /\*:data-\[slot=input-group\]:(?:bg-input\/30|border-input\/30)/)
})
