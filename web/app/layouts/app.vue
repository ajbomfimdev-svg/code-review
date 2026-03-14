<template>
  <div class="page-shell">
    <div class="workspace-layout">
      <AppSidebar />

      <main class="app-main">
        <TopCommandBar />
        <slot />
      </main>
    </div>
  </div>
</template>