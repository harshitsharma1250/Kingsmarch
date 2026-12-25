import type { Selection } from '../../types';

interface Props {
  to: Selection;
  label: string;
  onSelect: (sel: Selection) => void;
}

/** Text button that selects another region, structure or army. */
export default function EntityLink({ to, label, onSelect }: Props) {
  return (
    <button className="link" onClick={() => onSelect(to)}>
      {label}
    </button>
  );
}
