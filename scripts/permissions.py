"""Audit decoded Android manifest or the root of an iOS .app."""
import json, pathlib, plistlib, subprocess, sys, xml.etree.ElementTree as ET

path = pathlib.Path(sys.argv[1])
if path.is_file():
    root = ET.parse(path).getroot()
    if root.tag != 'manifest':
        sys.exit('Manifest inválido')
    names = {node.attrib['{http://schemas.android.com/apk/res/android}name']
             for node in root if node.tag.startswith('uses-permission')}
    print(sorted(names))
    allowed = {'android.permission.' + p for p in
               ('INTERNET', 'VIBRATE', 'ACCESS_NETWORK_STATE', 'WAKE_LOCK',
                'MODIFY_AUDIO_SETTINGS')}
    allowed.add(root.attrib['package'] + '.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION')
    if names - allowed:
        sys.exit('Permissões inesperadas: ' + str(names - allowed))
else:
    info = plistlib.loads((path / 'Info.plist').read_bytes())
    sensitive = [k for k in info if 'UsageDescription' in k or k == 'UIBackgroundModes']
    for file in path.rglob('PrivacyInfo.xcprivacy'):
        privacy = plistlib.loads(file.read_bytes())
        print(file.relative_to(path), json.dumps(privacy))
        if privacy.get('NSPrivacyTracking') or privacy.get('NSPrivacyTrackingDomains'):
            sensitive.append(str(file))
    if len(sys.argv) > 2 and sys.argv[2] == 'signed':
        data = subprocess.check_output(['codesign', '-d', '--entitlements', '-', str(path)])
        ent = plistlib.loads(data)
        print(ent)
        sensitive.extend(set(ent) - {'application-identifier','com.apple.developer.team-identifier',
                                     'get-task-allow','beta-reports-active','keychain-access-groups'})
        if ent.get('get-task-allow'):
            sensitive.append('debug')
    if sensitive:
        sys.exit('Revisar capacidades: ' + str(sensitive))
