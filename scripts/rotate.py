#!/usr/bin/env python3
"""Free-tools rotation helper (zero dependencies).

Reads a JSON registry mapping each production stage to a ranked list of
free-quota tools, tracks which tools are exhausted, and reports the
current available tool per stage.

Registry format (JSON):
    {"voiceover": ["cloud-tts-a", "cloud-tts-b", "open-source-tts"], ...}

Usage:
    rotate.py status [--registry PATH] [--state PATH]
    rotate.py mark-exhausted <stage> <tool> [--registry PATH] [--state PATH]
    rotate.py reset [--stage STAGE] [--registry PATH] [--state PATH]

State defaults to state.json next to this script.
"""

import argparse
import json
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))


def load_json(path, default):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def current_tool(tools, exhausted):
    for tool in tools:
        if tool not in exhausted:
            return tool
    return None


def print_status(registry, state):
    for stage in sorted(registry):
        tools = registry[stage]
        exhausted = state.get(stage, [])
        cur = current_tool(tools, exhausted)
        marks = ", ".join(
            f"{t} (exhausted)" if t in exhausted else t for t in tools
        )
        print(f"{stage}: current={cur or 'NONE'}  [{marks}]")


def main(argv=None):
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument(
        "--registry",
        default=os.path.join(SCRIPT_DIR, "..", "examples", "registry.example.json"),
        help="path to JSON registry (stage -> ranked tool list)",
    )
    common.add_argument(
        "--state",
        default=os.path.join(SCRIPT_DIR, "state.json"),
        help="path to state file (default: state.json next to this script)",
    )
    parser = argparse.ArgumentParser(description=__doc__, parents=[common])
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser(
        "status", parents=[common], help="show current available tool per stage"
    )
    p_mark = sub.add_parser(
        "mark-exhausted",
        parents=[common],
        help="mark a tool exhausted and show the next one",
    )
    p_mark.add_argument("stage")
    p_mark.add_argument("tool")
    p_reset = sub.add_parser("reset", parents=[common], help="clear exhausted marks")
    p_reset.add_argument("--stage", help="only reset this stage")
    args = parser.parse_args(argv)

    registry = load_json(args.registry, None)
    if registry is None:
        print(f"registry not found: {args.registry}", file=sys.stderr)
        return 1
    state = load_json(args.state, {})

    if args.command == "status":
        print_status(registry, state)
    elif args.command == "mark-exhausted":
        tools = registry.get(args.stage)
        if tools is None:
            print(f"unknown stage: {args.stage}", file=sys.stderr)
            return 1
        if args.tool not in tools:
            print(f"unknown tool for {args.stage}: {args.tool}", file=sys.stderr)
            return 1
        exhausted = state.setdefault(args.stage, [])
        if args.tool not in exhausted:
            exhausted.append(args.tool)
        save_json(args.state, state)
        nxt = current_tool(tools, exhausted)
        print(f"{args.stage}: {args.tool} marked exhausted; next={nxt or 'NONE'}")
    elif args.command == "reset":
        if args.stage:
            state.pop(args.stage, None)
            print(f"{args.stage}: reset")
        else:
            state = {}
            print("all stages reset")
        save_json(args.state, state)
        print_status(registry, state)
    return 0


if __name__ == "__main__":
    sys.exit(main())
