import { execFileSync } from 'node:child_process';

const WINDOWS_SCRIPT = `
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $picture = New-Object System.Drawing.Bitmap $screen.Width, $screen.Height
  [System.Drawing.Graphics]::FromImage($picture).CopyFromScreen(0, 0, 0, 0, $picture.Size)
  $encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
  $options = New-Object System.Drawing.Imaging.EncoderParameters 1
  $options.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 40L
  $picture.Save($env:PICTURE, $encoder, $options)
`;

/** The whole screen with the taskbar or dock, as a small JPEG. Linux has neither on GitHub's computers. */
export const takePicture = (path) => {
  if (process.platform === 'win32') {
    execFileSync('powershell', ['-NoProfile', '-Command', WINDOWS_SCRIPT], { env: { ...process.env, PICTURE: path } });
  } else if (process.platform === 'darwin') {
    execFileSync('screencapture', ['-x', '-t', 'jpg', path]);
    execFileSync('sips', ['-Z', '1000', '-s', 'formatOptions', '40', path]);
  }
};
