# 킥오프 나이트 빌드 스크립트
#
# js 폴더의 파일을 번호 순서대로 합쳐서 game.js 를 만든다.
# 합친 전체를 함수로 감싸는 것이 핵심이다. 그래야 save 나 applySave 같은
# 게임 내부 변수와 함수가 페이지 바깥에서 보이지 않아서, 주소창이나 북마크에
# javascript: 코드를 넣어 코인을 바꾸는 짓을 막을 수 있다.
#
# 중괄호 블록만으로는 부족하다. 자바스크립트는 블록 안에 쓴 function 선언을
# 바깥으로 새어 나가게 하기 때문에, 블록으로 감싸도 applySave 같은 함수는
# 여전히 바깥에서 부를 수 있다. 함수로 감싸야 전부 가둘 수 있다.
#
# js 폴더의 파일을 고친 뒤에는 반드시 이 스크립트를 다시 돌려야 한다.
# 돌리지 않으면 game.js 가 예전 내용이라 고친 것이 게임에 반영되지 않는다.
#
# 쓰는 법:  .\build.ps1

$ErrorActionPreference = 'Stop'

$LF = [string][char]10
$CR = [string][char]13

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$jsDir = Join-Path $root 'js'

if (-not (Test-Path $jsDir)) { throw ('js 폴더를 찾지 못했다: ' + $jsDir) }

$files = Get-ChildItem -Path $jsDir -Filter '*.js' | Sort-Object Name
if ($files.Count -eq 0) { throw 'js 폴더에 .js 파일이 없다' }

$parts = New-Object System.Collections.Generic.List[string]
$parts.Add('/* 이 파일은 build.ps1 이 js 폴더의 파일을 합쳐서 자동으로 만든다.')
$parts.Add('   직접 고치지 말 것. 고칠 곳은 js 폴더 안의 파일이고, 고친 뒤 build.ps1 을 다시 돌린다.')
$parts.Add('   전체를 함수로 감싸서 게임 내부 변수와 함수가 페이지 바깥에 드러나지 않게 한다. */')
$parts.Add('(function(){')
# 빌드 번호. 홈 화면 맨 아래에 작게 띄워서 지금 보고 있는 파일이 최신인지 바로 알 수 있게 한다.
# 깃허브 페이지가 game.js 를 10분 캐시해서 고친 것이 바로 안 보일 때가 있는데 그걸 구별하려고 넣었다.
$parts.Add(("const KNBUILD='" + (Get-Date -Format 'MMdd-HHmm') + "';"))

foreach ($f in $files) {
  $text = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
  $text = $text.Replace($CR + $LF, $LF).TrimEnd($LF)
  $parts.Add($text)
}

$parts.Add('})();')

$outPath = Join-Path $root 'game.js'
$body = ($parts -join $LF) + $LF
[System.IO.File]::WriteAllText($outPath, $body, (New-Object System.Text.UTF8Encoding $false))

$size = (Get-Item $outPath).Length
$lines = ($body.Split($LF).Count) - 1
Write-Host ('game.js 생성 완료 - 파일 ' + $files.Count + '개, ' + $lines + ' 줄, ' + $size + ' 바이트')
foreach ($f in $files) { Write-Host ('  + js/' + $f.Name) }
