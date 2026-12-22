/**
 * A QR code drawn from scratch: text in bytes, error correction level L (7 %, enough for a screen), versions 1 to 20:
 * up to 858 bytes. The bigger ones have squares too small for the camera of a phone.
 * Returns the rows of the square, true for dark; undefined if the text does not fit. It follows ISO/IEC 18004.
 */
const ecPerBlock = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28]
const blockCount = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8]

/** Modules left for data and error correction once the fixed patterns are drawn */
function rawModules(version: number): number {
    let modules = (16 * version + 128) * version + 64
    if (version >= 2) {
        const marks = Math.floor(version / 7) + 2
        modules -= (25 * marks - 10) * marks - 55
        if (version >= 7) modules -= 36
    }
    return modules
}

const dataBytes = (version: number) => Math.floor(rawModules(version) / 8) - ecPerBlock[version - 1] * blockCount[version - 1]

/** Product in the field GF(2⁸) of the standard */
function multiply(a: number, b: number): number {
    let result = 0
    for (let bit = 7; bit >= 0; bit -= 1) {
        result = (result << 1) ^ ((result >>> 7) * 0x11d)
        result ^= ((b >>> bit) & 1) * a
    }
    return result
}

function generator(degree: number): number[] {
    const result = Array<number>(degree).fill(0)
    result[degree - 1] = 1
    let root = 1
    for (let step = 0; step < degree; step += 1) {
        for (let index = 0; index < degree; index += 1) {
            result[index] = multiply(result[index], root)
            if (index + 1 < degree) result[index] ^= result[index + 1]
        }
        root = multiply(root, 2)
    }
    return result
}

function correction(data: number[], divisor: number[]): number[] {
    const result = divisor.map(() => 0)
    for (const byte of data) {
        const factor = byte ^ result.shift()!
        result.push(0)
        divisor.forEach((coefficient, index) => { result[index] ^= multiply(coefficient, factor) })
    }
    return result
}

function codewords(bytes: Uint8Array, version: number): number[] {
    const capacity = dataBytes(version)
    const bits: number[] = []
    const push = (value: number, length: number) => { for (let bit = length - 1; bit >= 0; bit -= 1) bits.push((value >>> bit) & 1) }
    push(4, 4)
    push(bytes.length, version < 10 ? 8 : 16)
    for (const byte of bytes) push(byte, 8)
    push(0, Math.min(4, capacity * 8 - bits.length))
    push(0, (8 - bits.length % 8) % 8)
    for (let pad = 0xec; bits.length < capacity * 8; pad ^= 0xec ^ 0x11) push(pad, 8)
    const data = Array.from({ length: capacity }, (_, index) => bits.slice(index * 8, index * 8 + 8).reduce((byte, bit) => byte * 2 + bit, 0))

    // The data goes in blocks, each with its own correction, and the bytes of the blocks are interleaved
    const blocks = blockCount[version - 1]
    const ecLength = ecPerBlock[version - 1]
    const total = Math.floor(rawModules(version) / 8)
    const shortBlocks = blocks - total % blocks
    const shortLength = Math.floor(total / blocks) - ecLength
    const divisor = generator(ecLength)
    let start = 0
    const parts = Array.from({ length: blocks }, (_, block) => {
        const part = data.slice(start, start += shortLength + (block < shortBlocks ? 0 : 1))
        return { part, ec: correction(part, divisor) }
    })
    const result: number[] = []
    for (let index = 0; index <= shortLength; index += 1) for (const { part } of parts) if (index < part.length) result.push(part[index])
    for (let index = 0; index < ecLength; index += 1) for (const { ec } of parts) result.push(ec[index])
    return result
}

function alignmentPositions(version: number): number[] {
    if (version === 1) return []
    const count = Math.floor(version / 7) + 2
    const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2
    const positions = [6]
    for (let position = version * 4 + 10; positions.length < count; position -= step) positions.splice(1, 0, position)
    return positions
}

const masks: Array<(x: number, y: number) => boolean> = [
    (x, y) => (x + y) % 2 === 0,
    (_, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
    (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0,
    (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0
]

/** How hard the drawing is to read: long runs, 2 × 2 squares, shapes like the corners and too much of one tone */
function penalty(rows: boolean[][]): number {
    const size = rows.length
    let score = 0
    for (const lines of [rows, rows.map((_, x) => rows.map((row) => row[x]))]) {
        for (const line of lines) {
            const text = line.map(Number).join('')
            for (const run of text.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2
            for (let x = 0; x + 11 <= size; x += 1) if (/^(?:10111010000|00001011101)/.test(text.slice(x, x + 11))) score += 40
        }
    }
    let dark = 0
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
        if (rows[y][x]) dark += 1
        if (x > 0 && y > 0 && rows[y][x] === rows[y - 1][x] && rows[y][x] === rows[y][x - 1] && rows[y][x] === rows[y - 1][x - 1]) score += 3
    }
    return score + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10
}

export function qrCode(text: string): boolean[][] | undefined {
    const bytes = new TextEncoder().encode(text)
    const version = ecPerBlock.findIndex((_, index) => 4 + (index + 1 < 10 ? 8 : 16) + bytes.length * 8 <= dataBytes(index + 1) * 8) + 1
    if (version === 0) return undefined

    const size = version * 4 + 17
    const rows = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
    const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
    const set = (x: number, y: number, dark: boolean) => {
        if (x < 0 || y < 0 || x >= size || y >= size) return
        rows[y][x] = dark
        fixed[y][x] = true
    }

    for (let index = 0; index < size; index += 1) {
        set(6, index, index % 2 === 0)
        set(index, 6, index % 2 === 0)
    }
    for (const [centreX, centreY] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
        for (let y = -4; y <= 4; y += 1) for (let x = -4; x <= 4; x += 1) {
            const ring = Math.max(Math.abs(x), Math.abs(y))
            set(centreX + x, centreY + y, ring !== 2 && ring !== 4)
        }
    }
    const marks = alignmentPositions(version)
    const last = marks.length - 1
    marks.forEach((centreX, column) => marks.forEach((centreY, row) => {
        // The three corners already have their own pattern
        if ((column === 0 && row === 0) || (column === 0 && row === last) || (column === last && row === 0)) return
        for (let y = -2; y <= 2; y += 1) for (let x = -2; x <= 2; x += 1) set(centreX + x, centreY + y, Math.max(Math.abs(x), Math.abs(y)) !== 1)
    }))
    if (version >= 7) {
        let rest = version
        for (let step = 0; step < 12; step += 1) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25)
        const bits = (version << 12) | rest
        for (let index = 0; index < 18; index += 1) {
            const dark = ((bits >>> index) & 1) === 1
            const far = size - 11 + index % 3
            const near = Math.floor(index / 3)
            set(far, near, dark)
            set(near, far, dark)
        }
    }
    const drawFormat = (mask: number) => {
        const data = (1 << 3) | mask
        let rest = data
        for (let step = 0; step < 10; step += 1) rest = (rest << 1) ^ ((rest >>> 9) * 0x537)
        const bits = ((data << 10) | rest) ^ 0x5412
        const bit = (index: number) => ((bits >>> index) & 1) === 1
        for (let index = 0; index <= 5; index += 1) set(8, index, bit(index))
        set(8, 7, bit(6))
        set(8, 8, bit(7))
        set(7, 8, bit(8))
        for (let index = 9; index < 15; index += 1) set(14 - index, 8, bit(index))
        for (let index = 0; index < 8; index += 1) set(size - 1 - index, 8, bit(index))
        for (let index = 8; index < 15; index += 1) set(8, size - 15 + index, bit(index))
        set(8, size - 8, true)
    }
    drawFormat(0)

    const data = codewords(bytes, version)
    let bitIndex = 0
    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5
        for (let step = 0; step < size; step += 1) for (const x of [right, right - 1]) {
            const upwards = ((right + 1) & 2) === 0
            const y = upwards ? size - 1 - step : step
            if (fixed[y][x] || bitIndex >= data.length * 8) continue
            rows[y][x] = ((data[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) === 1
            bitIndex += 1
        }
    }

    const plain = rows.map((row) => [...row])
    let best: { score: number; rows: boolean[][] } | undefined
    masks.forEach((masked, mask) => {
        plain.forEach((row, y) => row.forEach((dark, x) => { rows[y][x] = fixed[y][x] ? dark : dark !== masked(x, y) }))
        drawFormat(mask)
        const score = penalty(rows)
        if (!best || score < best.score) best = { score, rows: rows.map((row) => [...row]) }
    })
    return best!.rows
}
