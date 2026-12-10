import CoreGraphics
import Foundation
// click.swift <x> <y> [double]: a real left click at screen point (x, y).
let x = Double(CommandLine.arguments[1])!, y = Double(CommandLine.arguments[2])!
let p = CGPoint(x: x, y: y)
let clicks = CommandLine.arguments.count > 3 ? 2 : 1
CGEvent(mouseEventSource: nil, mouseType: .mouseMoved, mouseCursorPosition: p, mouseButton: .left)?.post(tap: .cghidEventTap)
usleep(80_000)
for n in 1...clicks {
    let down = CGEvent(mouseEventSource: nil, mouseType: .leftMouseDown, mouseCursorPosition: p, mouseButton: .left)!
    let up = CGEvent(mouseEventSource: nil, mouseType: .leftMouseUp, mouseCursorPosition: p, mouseButton: .left)!
    down.setIntegerValueField(.mouseEventClickState, value: Int64(n)); up.setIntegerValueField(.mouseEventClickState, value: Int64(n))
    down.post(tap: .cghidEventTap); usleep(40_000); up.post(tap: .cghidEventTap); usleep(60_000)
}
