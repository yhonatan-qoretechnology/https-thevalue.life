<?php
/**
 * Vista del instalador. Variables: $state, $error, $values, $checks, $dbError, $csrf, $demoEmail, $demoPassword.
 * Todo lo que se imprime pasa por $e() (escape HTML).
 * @var callable $e
 */
?><!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Instalar The Value</title>
<link rel="stylesheet" href="<?= $asset('assets/install/install.css') ?>">
</head>
<body>
<main class="card">
  <div class="bar"></div>
<?php if ($state === 'disabled'): ?>
  <h1>Instalador desactivado</h1>
  <p>Para usarlo, pon en el archivo <code>.env</code> una clave larga en <code>INSTALL_TOKEN</code> (mínimo 16 caracteres) y vuelve a abrir esta página.</p>
  <div class="warn">Cuando termines, borra <code>INSTALL_TOKEN</code> del <code>.env</code> y el archivo <code>install.php</code> del servidor.</div>
<?php elseif ($state === 'installed'): ?>
  <h1>Ya está instalado</h1>
  <p>Hay al menos una cuenta de administrador. Por seguridad, esta página ya no hace nada.</p>
  <div class="warn">Borra <code>install.php</code> del servidor y quita <code>INSTALL_TOKEN</code> del <code>.env</code> si aún no lo has hecho.</div>
  <p class="actions"><a class="btn" href="app/">Abrir el panel</a><a class="btn alt" href="./">Ver la web</a></p>
<?php elseif ($state === 'done'): ?>
  <h1>¡Listo! The Value está instalado</h1>
  <p>Se crearon las tablas y tu cuenta de administrador (<b><?= $e($values['email']) ?></b>).</p>
  <?php if ($values['demo']): ?><p>También se creó el usuario de prueba <code><?= $e($demoEmail) ?></code> / <code><?= $e($demoPassword) ?></code>. Puedes borrarlo desde Administración → Usuarios.</p><?php endif; ?>
  <div class="warn"><b>Último paso:</b> borra <code>install.php</code> del servidor y quita <code>INSTALL_TOKEN</code> del <code>.env</code>.</div>
  <p class="actions"><a class="btn" href="app/">Entrar al panel</a><a class="btn alt" href="./">Ver la web</a></p>
<?php else: ?>
  <h1>Instalar The Value</h1>
  <p>Crea las tablas en tu base de datos y tu cuenta de administrador. Solo se hace una vez.</p>
  <ul class="ck">
    <li><span class="dot <?= $dbError === null ? 'y' : 'n' ?>"><?= $dbError === null ? '✓' : '✕' ?></span>Conexión con la base de datos</li>
    <?php foreach ($checks as $c): ?><li><span class="dot <?= $c[1] ? 'y' : 'n' ?>"><?= $c[1] ? '✓' : '✕' ?></span><?= $e($c[0]) ?></li><?php endforeach; ?>
  </ul>
  <?php if ($dbError !== null): ?>
    <div class="err"><b>No se pudo conectar con la base de datos.</b><br><?= $e($dbError) ?></div>
  <?php else: ?>
    <?php if ($error !== ''): ?><div class="err"><?= $e($error) ?></div><?php endif; ?>
    <form method="post" autocomplete="off">
      <input type="hidden" name="csrf" value="<?= $e($csrf) ?>">
      <label for="install_token">Clave de instalación</label>
      <input type="password" id="install_token" name="install_token" required placeholder="La de INSTALL_TOKEN en el archivo .env">
      <p class="note">Así sabemos que eres tú quien instala, y no otra persona.</p>
      <label for="name">Tu nombre</label>
      <input type="text" id="name" name="name" required maxlength="120" value="<?= $e($values['name']) ?>">
      <label for="email">Tu correo (para entrar como administrador)</label>
      <input type="email" id="email" name="email" required maxlength="190" value="<?= $e($values['email']) ?>">
      <div class="row">
        <div><label for="password">Contraseña</label><input type="password" id="password" name="password" required minlength="8" maxlength="200" placeholder="Mínimo 8 caracteres"></div>
        <div><label for="password2">Repítela</label><input type="password" id="password2" name="password2" required minlength="8" maxlength="200"></div>
      </div>
      <label class="chk"><input type="checkbox" name="demo" value="1" <?= $values['demo'] ? 'checked' : '' ?>><span>Crear también el usuario de prueba (<code><?= $e($demoEmail) ?></code> / <code><?= $e($demoPassword) ?></code>) con la prueba gratis de Pro. No lo actives en producción.</span></label>
      <button type="submit">Instalar y crear mi cuenta</button>
    </form>
  <?php endif; ?>
<?php endif; ?>
</main>
</body>
</html>
