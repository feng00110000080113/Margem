"use client";

interface Props {
  num?: string;
  label: string;
  end?: string;
}

export function SectionRule({ num, label, end }: Props) {
  return (
    <div className="section-rule">
      <span className="label">
        {num && <span className="num">{num}</span>}
        {label}
      </span>
      <span className="line" />
      {end && <span className="end">{end}</span>}
    </div>
  );
}
