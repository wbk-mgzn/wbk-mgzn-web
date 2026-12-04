import { ImageResponse } from 'next/og';

export const alt = 'WBK MGZN';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        background: '#173f33',
        color: '#faf8ef',
        alignItems: 'center',
        justifyContent: 'center',
        border: '26px solid #d5e775',
        fontSize: 158,
        fontWeight: 800,
        letterSpacing: '-0.09em',
      }}
    >
      WBK MGZN<span style={{ color: '#d5e775' }}>.</span>
    </div>,
    size,
  );
}
