"use client";

import { useMemo } from "react";

interface PixelQrCodeProps {
  code: string;
  label?: string;
  className?: string;
  cellClassName?: string;
}

function createMatrix(code: string) {
  const size = 13;
  const seed = Array.from(code).reduce((total, character, index) => total + character.charCodeAt(0) * (index + 17), 0);

  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const isFrame =
        (row < 3 && column < 3) ||
        (row < 3 && column > size - 4) ||
        (row > size - 4 && column < 3);

      if (isFrame) {
        return true;
      }

      return ((seed + row * 19 + column * 11 + row * column * 7) % 5) <= 1;
    }),
  );
}

export function PixelQrCode({
  code,
  label = "Mã QR vé sự kiện",
  className = "rounded-[24px] border border-gray-200 bg-white p-3",
  cellClassName = "bg-gray-900",
}: PixelQrCodeProps) {
  const matrix = useMemo(() => createMatrix(code), [code]);

  return (
    <div className={className} aria-label={label} role="img">
      <div
        className="grid gap-[2px] rounded-2xl bg-white"
        style={{ gridTemplateColumns: `repeat(${matrix.length}, minmax(0, 1fr))` }}
      >
        {matrix.flatMap((row, rowIndex) =>
          row.map((filled, columnIndex) => (
            <span
              key={`${rowIndex}-${columnIndex}`}
              className={`aspect-square rounded-[2px] ${filled ? cellClassName : "bg-transparent"}`}
            />
          )),
        )}
      </div>
    </div>
  );
}
