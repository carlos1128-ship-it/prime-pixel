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
- `product_keys` para estoque de chaves digitais liberadas no pagamento aprovado
- `customers` para login/cadastro de cliente com senha hash e cookie HTTP-only
- RLS nas tabelas publicas, com leitura publica apenas para produtos/categorias/cupons ativos

Checkout Pix:

- `POST /api/cart/calculate` recalcula subtotal, cupom, desconto e total usando preços do banco.
- `POST /api/checkout/pix` cria pedido pending, chama Mercado Pago e retorna QR Code/copia e cola.
- `POST /api/webhooks/mercadopago` valida assinatura quando `WEBHOOK_SECRET` existe, consulta o pagamento e, se aprovado, marca pedido como paid, reduz estoque e incrementa uso do cupom.

Sem `MERCADO_PAGO_ACCESS_TOKEN`, o servidor retorna Pix demonstrativo para validar a tela localmente.

O painel em `/admin` usa a senha de `ADMIN_PASSWORD` e todas as escritas passam por endpoints protegidos no servidor. Para usar Supabase Auth em producao, crie o usuario no Auth e marque o perfil como admin:

```sql
insert into profiles (id, role)
values ('USER_ID_DO_AUTH', 'admin')
on conflict (id) do update set role = 'admin';
```

Depois disso, mantenha as rotas administrativas sempre protegidas no backend e preserve as policies RLS do arquivo SQL.
