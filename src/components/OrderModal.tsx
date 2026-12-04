import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  formatRub,
  getCutSpec,
  getGemSpec,
  getMetalSpec,
  getSettingSpec,
  getShankProfileSpec,
} from '../data/jewelryCatalog';
import { useRingStore } from '../state/useRingStore';

export const OrderModal: React.FC = () => {
  const { config, metrics, isOrderModalOpen, setIsOrderModalOpen } = useRingStore();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOrderModalOpen) return null;

  const metal = getMetalSpec(config.metal);
  const gem = getGemSpec(config.gem);
  const cut = getCutSpec(config.cut);
  const setting = getSettingSpec(config.setting);
  const shank = getShankProfileSpec(config.shankProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !consent) return;
    setSubmitted(true);
  };

  const handleClose = () => {
    setIsOrderModalOpen(false);
    setTimeout(() => setSubmitted(false), 250);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={handleClose}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={handleClose}
          aria-label="Закрыть окно"
        >
          <X size={18} />
        </button>

        {submitted ? (
          <div className="order-success">
            <h2 id="order-modal-title" className="modal-title">
              Эскиз передан в ателье
            </h2>
            <p className="modal-subtitle">
              Спасибо, {name}. Ювелир-технолог KĀRA подготовит подборку природных камней
              под ваши параметры и свяжется с вами по контакту {contact} в течение дня.
            </p>
            <button type="button" className="btn-primary" onClick={handleClose}>
              Вернуться к 3D-модели
            </button>
          </div>
        ) : (
          <>
            <h2 id="order-modal-title" className="modal-title">
              Запрос на изготовление
            </h2>
            <p className="modal-subtitle">
              Мы зафиксируем выбранную 3D-конфигурацию, подберём сертифицированный камень
              и пригласим вас на примерку восковой модели.
            </p>

            <dl className="spec-table tabular">
              <div className="spec-row">
                <dt>Конфигурация</dt>
                <dd>
                  {metal.shortName} {metal.hallmark} · {gem.name} {config.carat.toFixed(2)}{' '}
                  ct ({cut.name})
                </dd>
              </div>
              <div className="spec-row">
                <dt>Конструкция</dt>
                <dd>
                  {setting.name} · {shank.name} ({config.bandWidth.toFixed(1)} мм) · р.{' '}
                  {config.ringSize.toFixed(1)}
                </dd>
              </div>
              {config.engraving.trim() && (
                <div className="spec-row">
                  <dt>Гравировка</dt>
                  <dd>«{config.engraving.trim()}»</dd>
                </div>
              )}
              <div className="spec-row">
                <dt>Ориентировочная стоимость</dt>
                <dd>{formatRub(metrics.totalPriceRub)}</dd>
              </div>
            </dl>

            <form className="form-stack" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="order-name">Ваше имя</label>
                <input
                  id="order-name"
                  type="text"
                  required
                  className="form-input"
                  placeholder="Александра"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="order-contact">Телефон или Telegram</label>
                <input
                  id="order-contact"
                  type="text"
                  required
                  className="form-input"
                  placeholder="+7 (999) 000-00-00 или @username"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="order-comment">Пожелания к камню или срокам</label>
                <input
                  id="order-comment"
                  type="text"
                  className="form-input"
                  placeholder="Например, нужна готовность к определённой дате"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  Согласен на обработку контактных данных для расчёта и подготовки эскиза
                  в ювелирном ателье KĀRA
                </span>
              </label>

              <button
                type="submit"
                className="btn-primary"
                disabled={!consent || !name.trim() || !contact.trim()}
              >
                Отправить эскиз ювелиру
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
