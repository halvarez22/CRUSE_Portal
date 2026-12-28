-- CRUSE-APO-2026-086-C (PostgreSQL): Semilla Idempotente de Umbrales PLD/FT MXN/USD (Manual Cap. II.VI)
-- y Catálogo Dinámico de Conceptos Sospechosos de Extorsión SPEI (Guía UIF Abril 2026)

INSERT INTO system_financial_parameters (param_key, param_numeric_value, param_text_value, description) VALUES
  ('PLD_CASH_INDIVIDUAL_PF_MXN', 300000.000000, '300000.00', 'Umbral individual efectivo MXN Persona Física para agrupación y autorización DG (Manual PLD Cap. II.VI p. 179)'),
  ('PLD_CASH_INDIVIDUAL_PM_PFAE_MXN', 500000.000000, '500000.00', 'Umbral individual efectivo MXN PFAE/Persona Moral/Fideicomiso para agrupación y autorización DG (Manual PLD Cap. II.VI p. 180)'),
  ('PLD_CASH_MONTHLY_ACCUM_MXN', 1000000.000000, '1000000.00', 'Umbral acumulado mensual en 1 mes calendario por cliente en efectivo MXN para monitoreo reforzado (Manual PLD Cap. II.VI p. 181)'),
  ('PLD_CASH_MONTHLY_ACCUM_USD', 100000.000000, '100000.00', 'Umbral acumulado mensual en 1 mes calendario por cliente en divisas USD para monitoreo reforzado (Manual PLD Cap. II.VI p. 181)'),
  ('PLD_FX_CASH_DG_APPROVAL_PF_USD', 7500.000000, '7500.00', 'Umbral individual efectivo divisa USD Persona Física para autorización Dirección General (Manual PLD Cap. II.VI p. 179)'),
  ('PLD_FX_CASH_DG_APPROVAL_PM_USD', 50000.000000, '50000.00', 'Umbral individual efectivo divisa USD PFAE/PM/Fideicomiso para autorización Dirección General (Manual PLD Cap. II.VI p. 180)'),
  ('PLD_EXTORTION_SPEI_KEYWORDS_JSON', NULL, '["apoyo","urgente","celda","donativo","rescate","piso","cuota","proteccion","penal","reclusorio","fianza","emergencia","secuestro","extorsion"]', 'Catálogo dinámico JSON de conceptos sospechosos de extorsión SPEI (Guía UIF 8 Abril 2026)')
ON CONFLICT (param_key) DO NOTHING;
