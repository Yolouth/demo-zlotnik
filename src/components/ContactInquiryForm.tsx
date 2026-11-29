import { useState, type FormEvent } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { addInquiry } from '@/lib/storage';

export default function ContactInquiryForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();
    const contact = String(formData.get('contact') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    if (!name || !contact || !message) {
      setError('Uzupełnij wszystkie pola, abyśmy mogli odpowiedzieć na wiadomość.');
      return;
    }

    try {
      addInquiry({
        id: `INQ-${Date.now().toString().slice(-7)}`,
        name,
        contact,
        message,
        createdAt: new Date().toISOString(),
      });
      setSent(true);
      form.reset();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Coś poszło nie tak. Spróbuj ponownie.');
    }
  }

  if (sent) {
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={26} strokeWidth={1.5} />
        <h3>Dziękujemy za wiadomość.</h3>
        <p>Twoja wiadomość została zapisana w wersji demonstracyjnej. W prawdziwej pracowni wkrótce byśmy na nią odpowiedzieli.</p>
        <button type="button" className="text-link" onClick={() => setSent(false)}>Wyślij kolejną wiadomość <ArrowRight size={15} /></button>
      </div>
    );
  }

  return (
    <form className="inquiry-form" onSubmit={handleSubmit}>
      <div className="field-row">
        <label className="field"><span>Imię i nazwisko</span><input name="name" type="text" placeholder="Twoje imię i nazwisko" autoComplete="name" required /></label>
        <label className="field"><span>E-mail lub telefon</span><input name="contact" type="text" placeholder="Jak możemy się z Tobą skontaktować?" required /></label>
      </div>
      <label className="field"><span>Wiadomość</span><textarea name="message" placeholder="Napisz kilka słów o biżuterii lub sprawie, z którą się do nas zwracasz…" rows={4} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark" type="submit">Wyślij wiadomość <ArrowRight size={16} /></button>
      <p className="form-note">W tej wersji demonstracyjnej wiadomość jest zapisywana lokalnie w przeglądarce.</p>
    </form>
  );
}
