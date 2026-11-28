#!/usr/bin/env python3
"""Build public/data/attack_mvp.json for the MITRE ATT&CK Defense Explorer.

Self-contained and offline: all data is curated inline (standard library only).
No network access is attempted, so this always succeeds.

This project makes use of ATT&CK(R). (c) The MITRE Corporation.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ATTACK_VERSION = "20.1"
ATTRIBUTION = "This project makes use of ATT&CK®. © The MITRE Corporation."
DISCLAIMER = (
    "Educational use only. Control-to-technique mappings are a simplified, curated "
    "teaching aid and are not a security assessment, certification or guarantee of protection."
)
NOTES = [
    "Verified 28/11/2026 against the official STIX bundle enterprise-attack-20.1.json "
    "(github.com/mitre-attack/attack-stix-data): version, tactic IDs/names, technique tactics and mitigations.",
    "In v20.x 'Defense Evasion' is split into Stealth (TA0005) and Defense Impairment (TA0112). "
    "T1562 Impair Defenses is revoked (replaced by T1685 Disable or Modify Tools); T1070 Indicator Removal sits under Stealth.",
    "Techniques are shown under their primary tactic (first entry of tactic_ids). Tactics outside the 11 columns "
    "(e.g. Command and Control for T1659) are omitted from tactic_ids.",
    "mitigation_ids list every official mitigation on the parent technique; coverage counts only those that one of the "
    "14 controls maps to. T1087 Account Discovery has no official mitigation in this control set, so it always shows as exposed.",
]

CONTROLS = [
    ("ctrl-mfa", "Multi-Factor Authentication", "Identity", ["M1032"],
     "Require a second factor (app, passkey or hardware key) so a stolen password alone is not enough."),
    ("ctrl-pw-policy", "Password Manager & Unique Passwords", "Identity", ["M1027"],
     "Long, unique, manager-generated passwords for every account so one breach cannot be reused elsewhere."),
    ("ctrl-least-priv", "Least Privilege & Admin Separation", "Identity", ["M1026"],
     "Day-to-day accounts have no admin rights; privileged access uses separate, tightly controlled accounts."),
    ("ctrl-vlan", "Network / VLAN Segmentation", "Network", ["M1030"],
     "Split the network into zones (users, servers, IoT, guests) so a compromise cannot roam freely."),
    ("ctrl-firewall", "Host & Perimeter Firewall Filtering", "Network", ["M1037", "M1031"],
     "Default-deny inbound and filtered outbound traffic on hosts and the network edge, with intrusion prevention."),
    ("ctrl-tls", "Enforced HTTPS / TLS & Encrypted Traffic", "Network", ["M1041"],
     "Encrypt data in transit and sensitive data at rest so intercepted or tampered traffic is detectable or useless."),
    ("ctrl-patching", "Automated OS & Software Patching", "Endpoint", ["M1051"],
     "Apply operating system, browser and application updates automatically and promptly."),
    ("ctrl-av-edr", "Endpoint Protection / Antivirus", "Endpoint", ["M1049"],
     "Modern antivirus or EDR that blocks known malware and suspicious behaviour on every device."),
    ("ctrl-app-control", "Execution Prevention / App Allowlisting", "Endpoint", ["M1038"],
     "Only approved applications and scripts may run (e.g. WDAC, AppLocker, Santa)."),
    ("ctrl-web-headers", "Hardened HTTP Headers (CSP, HSTS) & Input Validation", "Web/Cloud", ["M1050", "M1048"],
     "Strict security headers, server-side input validation and sandboxed/isolated application components."),
    ("ctrl-rate-limit", "API Rate Limiting & Account Lockout", "Web/Cloud", ["M1036"],
     "Throttle login and API attempts and lock or challenge accounts after repeated failures."),
    ("ctrl-ai-guard", "AI Input Sanitization & Prompt Isolation", "Web/Cloud", ["M1054", "M1048"],
     "Treat LLM inputs as untrusted: sanitise, separate system and user content, and sandbox tool access."),
    ("ctrl-backups", "Offline / Immutable 3-2-1 Backups", "Resilience", ["M1053"],
     "Three copies, two media, one offline or immutable, with restores tested regularly."),
    ("ctrl-training", "Security Awareness & Phishing Training", "Human", ["M1017"],
     "Regular, practical training so people recognise and report phishing and suspicious requests."),
]

TACTICS = [
    ("TA0001", "Initial Access"),
    ("TA0002", "Execution"),
    ("TA0003", "Persistence"),
    ("TA0004", "Privilege Escalation"),
    ("TA0005", "Stealth"),
    ("TA0112", "Defense Impairment"),
    ("TA0006", "Credential Access"),
    ("TA0007", "Discovery"),
    ("TA0008", "Lateral Movement"),
    ("TA0010", "Exfiltration"),
    ("TA0040", "Impact"),
]

# Verified against the official MITRE ATT&CK STIX bundle enterprise-attack-20.1.json
# (github.com/mitre-attack/attack-stix-data, modified 2026-11-05), checked 28/11/2026.
# tactic_ids: official tactics that fall within the 11 columns shown (primary first).
# mitigation_ids: ALL official "mitigates" relationships on the parent technique (sub-techniques excluded).
# (id, name, tactic_ids, mitigation_ids, plain_english)
TECHNIQUES = [
    ("T1566", "Phishing", ["TA0001"], ["M1017", "M1021", "M1031", "M1047", "M1049", "M1054"],
     "Tricking someone with an email or message into opening a malicious attachment or link, or handing over credentials."),
    ("T1190", "Exploit Public-Facing Application", ["TA0001"], ["M1016", "M1026", "M1030", "M1035", "M1037", "M1048", "M1050", "M1051"],
     "Abusing a bug in an internet-facing website, API or server to get a foothold."),
    ("T1078", "Valid Accounts", ["TA0001", "TA0003", "TA0004", "TA0005"], ["M1013", "M1015", "M1017", "M1018", "M1026", "M1027", "M1032", "M1036"],
     "Logging in with real, stolen or guessed credentials so the activity looks legitimate."),
    ("T1133", "External Remote Services", ["TA0001", "TA0003"], ["M1021", "M1030", "M1032", "M1035", "M1042"],
     "Using VPNs, RDP gateways or other remote-access services exposed to the internet to get in."),
    ("T1659", "Content Injection", ["TA0001"], ["M1021", "M1041"],
     "Injecting malicious content into traffic or data a system trusts (officially Initial Access and Command and Control). "
     "Related to, but not the same as, prompt injection in AI workflows."),
    ("T1059", "Command and Scripting Interpreter", ["TA0002"], ["M1021", "M1026", "M1033", "M1038", "M1040", "M1042", "M1045", "M1047", "M1049"],
     "Running PowerShell, Bash, Python or other scripts to carry out malicious actions."),
    ("T1204", "User Execution", ["TA0002"], ["M1017", "M1021", "M1031", "M1033", "M1038", "M1040"],
     "Relying on a person to open a file or click a link that runs the attacker's code."),
    ("T1098", "Account Manipulation", ["TA0003", "TA0004"], ["M1018", "M1022", "M1026", "M1028", "M1030", "M1032", "M1042"],
     "Changing an account's permissions, keys or credentials to keep or widen access."),
    ("T1136", "Create Account", ["TA0003"], ["M1026", "M1028", "M1030", "M1032"],
     "Creating a new local, domain or cloud account as a backdoor."),
    ("T1053", "Scheduled Task/Job", ["TA0003", "TA0002", "TA0004"], ["M1018", "M1022", "M1026", "M1028", "M1047"],
     "Using cron, Task Scheduler or similar to run malicious code automatically and repeatedly."),
    ("T1068", "Exploitation for Privilege Escalation", ["TA0004"], ["M1019", "M1038", "M1048", "M1050", "M1051"],
     "Exploiting a software flaw to jump from a normal user to admin or system rights."),
    ("T1548", "Abuse Elevation Control Mechanism", ["TA0004"], ["M1018", "M1022", "M1026", "M1028", "M1038", "M1047", "M1051", "M1052"],
     "Bypassing UAC, sudo or similar controls to gain higher privileges without approval."),
    ("T1027", "Obfuscated Files or Information", ["TA0005"], ["M1017", "M1040", "M1047", "M1049"],
     "Packing, encoding or encrypting malicious code so it is hard to spot or analyse."),
    ("T1036", "Masquerading", ["TA0005"], ["M1017", "M1018", "M1022", "M1038", "M1040", "M1045", "M1047", "M1049"],
     "Disguising malicious files or processes with names and locations that look legitimate."),
    ("T1070", "Indicator Removal", ["TA0005"], ["M1022", "M1029", "M1041"],
     "Deleting or altering logs, files or other evidence to hide what happened."),
    ("T1685", "Disable or Modify Tools", ["TA0112"], ["M1018", "M1022", "M1024", "M1038", "M1042", "M1047", "M1054"],
     "Stopping, killing or reconfiguring antivirus, EDR, logging agents or other security tools to blind defenders. "
     "Replaces the revoked T1562 Impair Defenses."),
    ("T1686", "Disable or Modify System Firewall", ["TA0112"], ["M1018", "M1022", "M1024", "M1047"],
     "Turning off or adding permissive rules to the host firewall so malicious traffic can get in or out."),
    ("T1110", "Brute Force", ["TA0006"], ["M1018", "M1027", "M1032", "M1036"],
     "Guessing passwords at scale, including password spraying and credential stuffing."),
    ("T1555", "Credentials from Password Stores", ["TA0006"], ["M1026", "M1027", "M1051"],
     "Pulling saved passwords from browsers, keychains or password managers on a compromised device."),
    ("T1528", "Steal Application Access Token", ["TA0006"], ["M1017", "M1018", "M1021", "M1047"],
     "Stealing OAuth or API tokens (often via consent phishing) to access apps without a password."),
    ("T1046", "Network Service Discovery", ["TA0007"], ["M1030", "M1031", "M1042"],
     "Scanning the network to find which hosts and services are reachable."),
    ("T1087", "Account Discovery", ["TA0007"], ["M1018", "M1028"],
     "Listing users and admin accounts to pick the next target."),
    ("T1021", "Remote Services", ["TA0008"], ["M1018", "M1027", "M1032", "M1035", "M1042", "M1047"],
     "Moving between machines using RDP, SSH, SMB or similar with stolen credentials."),
    ("T1041", "Exfiltration Over C2 Channel", ["TA0010"], ["M1031", "M1057"],
     "Sending stolen data out over the same channel used to control the malware."),
    ("T1486", "Data Encrypted for Impact", ["TA0040"], ["M1040", "M1053"],
     "Ransomware: encrypting files and systems so the victim cannot use them."),
    ("T1498", "Network Denial of Service", ["TA0040"], ["M1037"],
     "Flooding a network or service with traffic so legitimate users cannot reach it."),
]


def build() -> dict:
    tactics = [{"id": tid, "name": name, "order": i + 1} for i, (tid, name) in enumerate(TACTICS)]
    controls = [
        {"id": cid, "label": label, "category": cat, "description": desc, "mitigates_mitre_ids": mids}
        for cid, label, cat, mids, desc in CONTROLS
    ]
    techniques = [
        {
            "id": tid,
            "name": name,
            "tactic_ids": tactic_ids,
            "plain_english": text,
            "mitigation_ids": mids,
            "mitre_url": f"https://attack.mitre.org/techniques/{tid}/",
        }
        for tid, name, tactic_ids, mids, text in TECHNIQUES
    ]
    validate(controls, tactics, techniques)
    return {
        "meta": {
            "attack_version": ATTACK_VERSION,
            "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "attribution": ATTRIBUTION,
            "disclaimer": DISCLAIMER,
            "notes": NOTES,
        },
        "controls": controls,
        "tactics": tactics,
        "techniques": techniques,
    }


def validate(controls, tactics, techniques) -> None:
    assert len(controls) == 14, f"expected 14 controls, got {len(controls)}"
    assert len(tactics) == 11, f"expected 11 tactics, got {len(tactics)}"
    assert len(techniques) == 26, f"expected 26 techniques, got {len(techniques)}"
    tactic_ids = {t["id"] for t in tactics}
    control_mids = {m for c in controls for m in c["mitigates_mitre_ids"]}
    for t in techniques:
        bad = [x for x in t["tactic_ids"] if x not in tactic_ids]
        assert not bad, f"{t['id']} references unknown tactics {bad}"
        if not set(t["mitigation_ids"]) & control_mids:
            print(f"note: {t['id']} has no official mitigation covered by the control set (always exposed)")
    for tid in tactic_ids:
        assert any(t["tactic_ids"][0] == tid for t in techniques), f"tactic {tid} has no primary technique"


def main() -> int:
    out = Path(__file__).resolve().parent.parent / "public" / "data" / "attack_mvp.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    data = build()
    out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {out} ({len(data['controls'])} controls, {len(data['tactics'])} tactics, "
          f"{len(data['techniques'])} techniques)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
