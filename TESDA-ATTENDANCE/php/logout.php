<?php
session_start();
session_destroy();
header('Location: ../html/IDLE_home.html');
exit;
?>