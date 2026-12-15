"""Run python android_e2e.py SERIAL with Vigor Dev open on a paired test device.

Requires Python 3.10+, adb, English UI, portrait, no existing draft and a
weighted first row visible in today's routine. Adds one synced test workout.
Use a dedicated test account with no concurrent writes. See PRD.md.
"""

import argparse
import re
import subprocess
import time
import xml.etree.ElementTree as ET

APP = "com.oshiogwe.fitnesstracker.dev"


def shell(command):
    result = subprocess.run(
        ["adb", "-s", serial, "shell", command],
        capture_output=True, timeout=20,
    )
    if result.returncode:
        raise RuntimeError("Device command failed. Check adb and the Dev installation.")
    return result.stdout.decode("utf-8", errors="replace")


def foreground():
    if not re.search(r"mCurrentFocus=.*\s" + re.escape(APP) + "/", shell("dumpsys window")):
        raise RuntimeError("Open Vigor Dev and keep it in the foreground.")


def act(command):
    foreground()
    shell("input " + command)
    time.sleep(0.4)


def restart():
    foreground()
    shell(f"am force-stop {APP}")
    shell(f"am start -W -n {APP}/com.oshiogwe.fitnesstracker.MainActivity")
    time.sleep(2)
    return screen("Synced")


def label(node):
    return (node["text"] or node["content-desc"]).strip()


def screen(expected, timeout=20):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        foreground()
        xml = shell('f=$(mktemp /data/local/tmp/vigor.XXXXXX) || exit 1; '
                    'trap \'rm -f "$f"\' EXIT; '
                    'uiautomator dump "$f" >/dev/null && cat "$f"')
        if xml.strip():
            nodes = [n.attrib for n in ET.fromstring(xml).iter("node") if n.get("package") == APP]
            if any(expected in label(n) for n in nodes):
                return nodes
    raise AssertionError(f"Timed out waiting for {expected}")


def find(nodes, pattern):
    for node in nodes:
        if re.fullmatch(pattern, label(node)):
            return node
    raise AssertionError(f"Missing {pattern}")


def bounds(node):
    return tuple(map(int, re.findall(r"-?\d+", node["bounds"])))


def tap(node):
    x, y, right, bottom = bounds(node)
    if node["enabled"] != "true" or bottom - y < 20 or right <= x:
        raise AssertionError("Expected an enabled, visible control")
    act(f"tap {(x + right) // 2} {(y + bottom) // 2}")


def enter(node, value):
    tap(node)
    act("keyevent MOVE_END DEL")
    act("text " + value)
    if "mInputShown=true" in shell("dumpsys input_method"):
        act("keyevent BACK")


def fields(nodes):
    return [n for n in nodes if n["class"] == "android.widget.EditText"]


def totals(nodes):
    labels = [label(n) for n in nodes]
    end = labels.index("Kg lifted")
    return tuple(int(labels[i].replace(",", "")) for i in (end - 5, end - 3, end - 1))


def week_date(nodes):
    return label(find(nodes, r"\d+ [A-Za-z]+ \d{4}"))


def week_arrows(nodes):
    return [n for n in nodes if n["class"] == "android.widget.Button" and not label(n)]


def run():
    home = restart()
    find(home, "DEV")
    if any(label(n) == "Resume workout" for n in home):
        raise RuntimeError("Existing draft. Leave it intact and use a clean test account.")
    workouts, sets, kg = totals(home)
    tap(find(home, "WORKOUT"))
    week = screen("THIS WEEK")
    tap(find(week, "Start another workout|Start workout|Train today"))
    draft = screen("Rate set")
    first, reps = fields(draft)[:2]
    if bounds(first)[1] != bounds(reps)[1]:
        raise AssertionError("Expected a weighted first row")
    enter(first, "12.5")
    enter(reps, "0")
    invalid = screen("Rate set")
    assert find(invalid, "Rate set")["enabled"] == "false"
    assert [label(n) for n in fields(invalid)[:2]] == ["12.5", "0"]
    enter(fields(invalid)[1], "8")
    tap(find(screen("Rate set"), "Rate set"))
    tap(find(screen("EASY"), "EASY .*"))
    screen("Undo easy")
    tap(find(restart(), "Resume workout"))
    resumed = screen("Undo easy")
    assert [label(n) for n in fields(resumed)[:2]] == ["12.5", "8"]
    print("PASS zero reps rejected and rated set restored after restart")

    tap(find(resumed, "Undo easy"))
    reopened = screen("Rate set")
    assert find(reopened, "Finish")["enabled"] == "false"
    enter(fields(reopened)[1], "10")
    tap(find(screen("Rate set"), "Rate set"))
    tap(find(screen("IDEAL"), "IDEAL .*"))
    tap(find(screen("Undo ideal"), "Finish|Complete ✓"))
    tap(find(screen("Save 1 of "), "Save"))
    summary = screen("Saved to cloud", timeout=90)
    assert totals(summary) == (1, 1, 125)
    home = restart()
    expected = (workouts + 1, sets + 1, kg + 125)
    assert totals(home) == expected
    tap(find(home, "WORKOUT"))
    tap(find(screen("View summary"), "View summary"))
    tap(find(screen("Saved to cloud"), "View workout"))
    log = screen("Read only")
    for value in (r"12\.5", "10", "Ideal"):
        find(log, value)
    print("PASS edited set synced once and reopened in the read-only log")

    act("keyevent BACK")
    act("keyevent BACK")
    tap(find(screen("PROGRESS"), "PROGRESS"))
    progress = screen("WEEKLY VOLUME")
    assert totals(progress) == expected
    previous, following = week_arrows(progress)
    assert following["enabled"] == "false"
    tap(previous)
    past = screen("Week of")
    assert week_date(past) != week_date(progress)
    tap(week_arrows(past)[1])
    assert week_date(screen("Week of")) == week_date(progress)
    print("PASS weekly totals and week navigation")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("serial")
    serial = parser.parse_args().serial
    if not __debug__:
        parser.error("Run without -O to enable checks.")
    run()
