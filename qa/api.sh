U=$1; OLD=$(( $(date +%s%3N) - 10000 )); NOW=$(date +%s%3N)
B='{"type":"brief","locale":"en","services":["exhibitions","film"],"objectives":"National pavilion with a launch film","timeline":"q","budget":"b3","location":"Riyadh","extra":"","org":"Test Authority","orgType":"government","name":"QA Tester","email":"qa@example.com","phone":"+966500000000","consent":true,"marketing":false}'
req(){ curl -s -o /tmp/r.json -w "%{http_code}" -X POST "$U/api/leads/" "$@"; echo " $(head -c 220 /tmp/r.json)"; }
echo -n "too-fast:        "; req --form-string "payload=$B" --form-string "t=$NOW"
echo -n "honeypot:        "; req --form-string "payload=$B" --form-string "t=$OLD" --form-string "website=spam.example"
echo -n "invalid payload: "; req --form-string 'payload={"type":"brief","locale":"en","services":[],"email":"x"}' --form-string "t=$OLD"
echo -n "bad file type:   "; printf 'MZ' > /tmp/evil.exe; req --form-string "payload=$B" --form-string "t=$OLD" -F "files=@/tmp/evil.exe;type=application/x-msdownload"
echo -n "valid brief:     "; printf '%%PDF-1.4' > /tmp/brief.pdf; req --form-string "payload=$B" --form-string "t=$OLD" -F "files=@/tmp/brief.pdf;type=application/pdf"
echo -n "6th (ratelimit): "; req --form-string "payload=$B" --form-string "t=$OLD"
