$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies @('System.Drawing.Common', 'System.Drawing.Primitives', 'System.Collections', 'System.Runtime', 'System.Runtime.InteropServices', 'System.Private.Windows.GdiPlus', 'System.Private.Windows.Core') -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Collections.Generic;
public static class LogoGifPalette {
  public static void Save(Bitmap input, string path, Color bg, Color ink, Color accent) {
    var colors = new List<Color> { bg, ink, accent };
    AddRamp(colors, bg, ink, 128);
    AddRamp(colors, bg, accent, 64);
    AddRamp(colors, ink, accent, 64);
    using (var output = new Bitmap(input.Width, input.Height, PixelFormat.Format8bppIndexed)) {
      var palette = output.Palette;
      for (int i = 0; i < 256; i++) palette.Entries[i] = colors[i];
      output.Palette = palette;
      var bits = output.LockBits(new Rectangle(0, 0, output.Width, output.Height), ImageLockMode.WriteOnly, PixelFormat.Format8bppIndexed);
      var bytes = new byte[bits.Stride * output.Height];
      var cache = new Dictionary<int, byte>();
      for (int y = 0; y < input.Height; y++) for (int x = 0; x < input.Width; x++) {
        var pixel = input.GetPixel(x, y);
        byte nearest;
        if (!cache.TryGetValue(pixel.ToArgb(), out nearest)) {
          int best = Int32.MaxValue;
          nearest = 0;
          for (int i = 0; i < colors.Count; i++) {
            int r = pixel.R - colors[i].R, g = pixel.G - colors[i].G, b = pixel.B - colors[i].B;
            int distance = r*r + g*g + b*b;
            if (distance < best) { best = distance; nearest = (byte)i; }
          }
          cache[pixel.ToArgb()] = nearest;
        }
        bytes[y * bits.Stride + x] = nearest;
      }
      Marshal.Copy(bytes, 0, bits.Scan0, bytes.Length);
      output.UnlockBits(bits);
      output.Save(path, ImageFormat.Gif);
    }
  }
  static void AddRamp(List<Color> colors, Color a, Color b, int steps) {
    for (int i = 1; i < steps; i++) colors.Add(Color.FromArgb(
      a.R + (b.R-a.R)*i/steps, a.G + (b.G-a.G)*i/steps, a.B + (b.B-a.B)*i/steps));
  }
}
'@
$taskDir = $PSScriptRoot
$sourcePath = 'C:/Users/22860/AppData/Local/Temp/codex-clipboard-4f4b76bc-a4a6-4f9d-867b-35b80005dc99.png'
Copy-Item -LiteralPath $sourcePath -Destination (Join-Path $taskDir 'terminal-logo.png')
$logo = [Drawing.Bitmap]::FromFile($sourcePath)
$bg = $logo.GetPixel(0, 0)
$bgHex = '#{0:X2}{1:X2}{2:X2}' -f $bg.R, $bg.G, $bg.B
$orange = [Drawing.ColorTranslator]::FromHtml('#D98968')
$ink = $logo.GetPixel(35, 20)
$font = [Drawing.Font]::new('Microsoft YaHei UI', 36, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
$inkBrush = [Drawing.SolidBrush]::new($ink)
$cursorBrush = [Drawing.SolidBrush]::new($orange)
$format = [Drawing.StringFormat]::GenericTypographic.Clone()
$format.FormatFlags = [Drawing.StringFormatFlags]::NoClip
$word = [char[]]'无限进步'
for ($count = 0; $count -le 4; $count++) {
  foreach ($visible in @(0, 1)) {
    $bitmap = [Drawing.Bitmap]::new(640, 200)
    $g = [Drawing.Graphics]::FromImage($bitmap)
    $g.Clear($bg)
    $g.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.DrawImageUnscaled($logo, 180, 62)
    for ($index = 0; $index -lt $count; $index++) {
      $g.DrawString([string]$word[$index], $font, $inkBrush, [single](268 + 40 * $index), [single]76, $format)
    }
    if ($visible) { $g.FillRectangle($cursorBrush, (268 + 40 * $count), 120, 14, 3) }
    [LogoGifPalette]::Save($bitmap, (Join-Path $taskDir ('frame-{0}-{1}.gif' -f $count, $visible)), $bg, $ink, $orange)
    if ($count -eq 4 -and $visible -eq 1) {
      $bitmap.Save((Join-Path $taskDir 'infinite-progress-still.png'), [Drawing.Imaging.ImageFormat]::Png)
    }
    $g.Dispose()
    $bitmap.Dispose()
  }
}
$encodedLogo = [Convert]::ToBase64String([IO.File]::ReadAllBytes($sourcePath))
$svg = Get-Content -LiteralPath (Join-Path $taskDir 'logo-template.svg') -Raw
$svg = $svg.Replace('__LOGO__', $encodedLogo).Replace('__BACKGROUND__', $bgHex)
[IO.File]::WriteAllText((Join-Path $taskDir 'infinite-progress.svg'), $svg, [Text.UTF8Encoding]::new($false))
$html = Get-Content -LiteralPath (Join-Path $taskDir 'preview-template.html') -Raw
$html = $html.Replace('__SVG__', $svg).Replace('__BACKGROUND__', $bgHex)
[IO.File]::WriteAllText((Join-Path $taskDir 'infinite-progress.html'), $html, [Text.UTF8Encoding]::new($false))
$format.Dispose()
$font.Dispose()
$inkBrush.Dispose()
$cursorBrush.Dispose()
$logo.Dispose()
Write-Output "Rendered 10 animation states. Background: $bgHex"
