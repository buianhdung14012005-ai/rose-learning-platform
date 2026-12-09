import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { getLessonQrUrl } from '../../utils/qrUrl';

interface QrCodeBoxProps {
  cardId: string;
  size?: number;
  showCaption?: boolean;
}

export const QrCodeBox: React.FC<QrCodeBoxProps> = ({
  cardId,
  size = 96,
  showCaption = true,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const url = getLessonQrUrl(cardId);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#34495A',
        light: '#FFFFFF',
      },
    })
      .then((img) => {
        if (active) setDataUrl(img);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [url, size]);

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div
        style={{
          width: size,
          height: size,
          padding: 5,
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          border: '1.5px solid var(--color-border-strong)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`Mã QR mở bài học ${cardId}`}
            width={size - 10}
            height={size - 10}
            style={{ borderRadius: 6 }}
          />
        ) : (
          <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>QR...</span>
        )}
      </div>
      {showCaption && (
        <span
          style={{
            fontSize: '0.72rem',
            textAlign: 'center',
            color: 'var(--color-text-muted)',
            maxWidth: 160,
            lineHeight: 1.35,
          }}
        >
          Quét mã QR để nghe phát âm và cùng con luyện tập.
        </span>
      )}
    </div>
  );
};
