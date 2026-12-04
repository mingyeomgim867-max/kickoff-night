# 포트를 바꿀 수 있게 해 뒀다. 1대1 대전을 혼자 테스트할 때 쓴다.
# 파이어베이스 로그인은 주소(포트까지)별로 따로 저장되므로 포트가 다른 서버를 두 개 띄우면
# 같은 브라우저에서도 계정 두 개로 동시에 로그인할 수 있다.
param([int]$port = 8777)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
$listener.Start()
Write-Host "serving $root on http://127.0.0.1:$port/"
while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $stream = $client.GetStream()
    $buf = New-Object byte[] 8192
    $n = $stream.Read($buf, 0, $buf.Length)
    $req = [System.Text.Encoding]::ASCII.GetString($buf, 0, $n)
    $first = ($req -split "`r`n")[0]
    $path = ($first -split ' ')[1]
    if (-not $path) { $path = '/' }
    $path = ($path -split '\?')[0]
    $rel = [System.Uri]::UnescapeDataString($path).TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $file = Join-Path $root $rel
    $full = [System.IO.Path]::GetFullPath($file)
    if ($full.StartsWith($root) -and (Test-Path $full -PathType Leaf)) {
      $body = [System.IO.File]::ReadAllBytes($full)
      $ext = [System.IO.Path]::GetExtension($full).ToLower()
      switch ($ext) {
        '.html' { $ct = 'text/html; charset=utf-8' }
        '.js'   { $ct = 'text/javascript; charset=utf-8' }
        '.css'  { $ct = 'text/css; charset=utf-8' }
        '.json' { $ct = 'application/json; charset=utf-8' }
        default { $ct = 'application/octet-stream' }
      }
      $head = "HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
    } else {
      $body = [System.Text.Encoding]::UTF8.GetBytes('not found')
      $head = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
    }
    $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($hb, 0, $hb.Length)
    $stream.Write($body, 0, $body.Length)
    $stream.Flush()
  } catch {
    Write-Host ('err: ' + $_.Exception.Message)
  } finally {
    $client.Close()
  }
}

# 쓰는 법: .\tools\serve.ps1          ->  http://127.0.0.1:8777/index.html
#          .\tools\serve.ps1 -port 8778 ->  http://127.0.0.1:8778/index.html
# 캐시를 끄고 저장소 폴더를 그대로 열어준다. 고친 걸 바로 새로고침해서 볼 수 있다.
# 멈추려면 창을 닫거나 Ctrl+C.
