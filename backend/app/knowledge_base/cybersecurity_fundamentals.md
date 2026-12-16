# CyberShield AI - Cybersecurity Knowledge Base

## 1. Cybersecurity Fundamentals

Cybersecurity protects systems, networks, applications, and information from unauthorized access, modification, disruption, or destruction.

The CIA Triad:
- Confidentiality: Information is accessible only to authorized users.
- Integrity: Information remains accurate and unaltered.
- Availability: Systems and information remain accessible when needed.

## 2. Malware

Malware is software designed to perform unauthorized or harmful activities.

Common categories:
- Ransomware: Encrypts or blocks access to data and demands payment.
- Trojan: Malicious software disguised as legitimate software.
- Spyware: Collects information without authorization.
- Worm: Self-propagates between systems.
- Rootkit: Hides malicious activity or unauthorized access.

Defenses include endpoint protection, patch management, least-privilege access, backups, and network monitoring.

## 3. Phishing

Phishing is a social engineering attack that tricks users into revealing credentials or sensitive information.

Warning signs:
- Unexpected credential requests.
- Suspicious links or attachments.
- Impersonation of trusted organizations.
- Urgent or threatening messages.

Defenses include MFA, email filtering, awareness training, and domain verification.

## 4. Network Security

Network security protects communication systems and infrastructure.

Technologies:
- Firewall: Controls network traffic based on security rules.
- IDS: Detects suspicious network activity.
- IPS: Detects and can block malicious traffic.
- VPN: Creates an encrypted communication tunnel.
- SIEM: Collects and analyzes security logs.

## 5. Web Application Security

SQL Injection occurs when untrusted input is improperly included in database queries.

Prevention:
- Parameterized SQL queries.
- Input validation.
- Least-privilege database accounts.

Cross-Site Scripting (XSS) occurs when malicious scripts execute in another user's browser.

Prevention:
- Context-aware output encoding.
- Input validation.
- Content Security Policy.

Cross-Site Request Forgery (CSRF) tricks an authenticated browser into making an unwanted request.

Prevention:
- CSRF tokens.
- SameSite cookies.
- Origin validation.

## 6. Vulnerability Management

A vulnerability is a weakness that may be exploited to compromise a system.

- CVE: A publicly assigned identifier for a cybersecurity vulnerability.
- CVSS: A framework used to communicate vulnerability severity.

Vulnerability management lifecycle:
1. Asset discovery.
2. Vulnerability identification.
3. Risk assessment.
4. Prioritization.
5. Remediation.
6. Verification.

## 7. Indicators of Compromise (IOC)

An IOC is an observable artifact that may indicate malicious activity.

Examples:
- Suspicious IP addresses.
- Malicious domains.
- File hashes.
- Unexpected processes.
- Unusual network connections.

Evaluate IOCs using context, source reliability, timestamps, and supporting evidence. An IOC alone does not prove compromise.

## 8. MITRE ATT&CK

MITRE ATT&CK is a knowledge base describing adversary tactics and techniques based on observed real-world behavior.

- Tactics describe adversary objectives.
- Techniques describe how those objectives may be achieved.

Security teams use ATT&CK for threat modeling, detection engineering, incident investigation, and security coverage assessment.

## 9. Incident Response

Incident response lifecycle:
1. Preparation.
2. Detection and analysis.
3. Containment.
4. Eradication.
5. Recovery.
6. Lessons learned.

Organizations should preserve evidence, document investigation activities, and follow approved response procedures.

## 10. Security Best Practices

- Enable multi-factor authentication.
- Apply security patches regularly.
- Use least-privilege access.
- Encrypt sensitive data.
- Maintain tested backups.
- Monitor security logs.
- Segment critical networks.
- Maintain an incident response plan.
