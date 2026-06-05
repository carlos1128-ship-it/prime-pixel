# Prime Pixel Supabase

O servidor Node usa `DATABASE_URL` apenas no backend. Nunca coloque a URL do banco, service role key ou segredo em arquivos publicos do front.

```powershell
$env:DATABASE_URL = "postgresql://..."
$env:ADMIN_PASSWORD = "288911"
$env:NEXT_PUBLIC_SITE_URL = "https://seudominio.com"
$env:MERCADO_PAGO_ACCESS_TOKEN = "APP_USR..."
$env:WEBHOOK_SECRET = "um-segredo-forte"
npm install
npm start
```

Ao iniciar, o servidor executa `supabase-schema.sql` e cria:

- `profiles`, `categories`, `products`, `coupons`, `orders`, `order_items`
- `game_keys` para estoque de chaves digitais liberadas no pagamento aprovado
- `integration_logs` para erros de gateway/webhook
- `customers` para login/cadastro de cliente com senha hash e cookie HTTP-only
- RLS nas tabelas publicas, com leitura publica apenas para produtos/categorias/cupons ativos

Checkout Pix:

- `POST /api/cart/calculate` recalcula subtotal, cupom, desconto e total usando precos do banco.
- `POST /api/checkout/pix` cria pedido pending, chama Mercado Pago e retorna QR Code/copia e cola.
- `POST /api/webhooks/mercadopago` valida assinatura quando `WEBHOOK_SECRET` existe, consulta o pagamento pelo ID enviado e, se o Mercado Pago retornar `status = approved`, marca pedido como pago, reduz estoque, incrementa uso do cupom e libera entregaveis.
- `GET /api/orders/:id` retorna status, itens e keys entregues para a tela `/pedido/:id`.
- `GET /api/orders/:id/status` retorna o mesmo status em formato seguro para polling.

Entrega digital:

- Produtos usam `delivery_type`: `key`, `link` ou `manual`.
- Keys e links importados no admin entram em `product_deliverables` e sao vinculados atomicamente ao pedido pago.
- Para produto do tipo `link`, cadastre um link unico por linha. Se o estoque for 40, cadastre 40 links disponiveis; cada venda consome um link e ele nao volta para outro cliente.
- `delivery_url` fica apenas como campo auxiliar/legado. A entrega automatica de link usa `product_deliverables`.
- Entrega manual fica como `paid_pending_delivery`.
- Webhooks recebidos sao registrados em `webhook_logs`.

Sem `MERCADO_PAGO_ACCESS_TOKEN`, o servidor retorna Pix demonstrativo para validar a tela localmente.

O painel em `/admin` usa a senha de `ADMIN_PASSWORD` e todas as escritas passam por endpoints protegidos no servidor. Para usar Supabase Auth em producao, crie o usuario no Auth e marque o perfil como admin:

```sql
insert into profiles (id, role)
values ('USER_ID_DO_AUTH', 'admin')
on conflict (id) do update set role = 'admin';
```

Depois disso, mantenha as rotas administrativas sempre protegidas no backend e preserve as policies RLS do arquivo SQL.
