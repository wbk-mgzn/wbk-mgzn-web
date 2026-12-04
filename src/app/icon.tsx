import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#f9f8f2',
        background: '#173f33',
        fontWeight: 800,
        fontSize: 44,
      }}
    >
      W<span style={{ color: '#d5e775' }}>.</span>
    </div>,
    size,
  );
}
