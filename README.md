# 🚀 Notion Sync Bot – Charrúa Edition  

Un botcito que (por ahora) conecta **Notion** con tu flujo de trabajo de productos y tareas y conecta el WooCommerce con las bases de datos de productos.  
Automatizacion para ocuparte de tickear casilleros de tareas terminadas y **no preocuparte por nada mas.**  

---

## ✨ ¿Qué hace?
- 🔗 **Relaciona** automáticamente los nuevos productos con la tarea correspondiente.  
- 🟢 **Actualiza estados**: si tenés productos en *Sin empezar*, la tarea queda en *Pendiente*;  
  si alguno está *En curso*, la tarea pasa a *En Proceso*;  
  y si todo queda *Listo*, la tarea se marca como *Terminado* y se limpia la relación.  
- ⏱ Corre en intervalos configurables y también a las 09:00 (Montevideo time 🕘).  

---

## 🛠 Requisitos
- Node.js 18+ (mejor aún si usás 20+).
- Una base de datos en Notion para **Productos**.
- Una base de datos en Notion para **Tareas**.
- Token de integración con permisos para leer/escribir en esas DBs.

---

## ⚙️ Instalación
```bash
git clone https://github.com/tu-user/tu-repo.git
cd tu-repo
npm install
