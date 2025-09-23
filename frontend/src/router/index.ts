import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        title: '笔记列表'
      }
    },
    {
      path: '/create',
      name: 'create',
      component: () => import('../views/CreateNoteView.vue'),
      meta: {
        title: '新建笔记'
      }
    },
    {
      path: '/note/:id',
      name: 'note-detail',
      component: () => import('../views/NoteDetailView.vue'),
      meta: {
        title: '笔记详情'
      }
    },
    {
      path: '/edit/:id',
      name: 'edit-note',
      component: () => import('../views/EditNoteView.vue'),
      meta: {
        title: '编辑笔记'
      }
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('../views/ProjectsView.vue'),
      meta: {
        title: '项目管理'
      }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
      meta: {
        title: '页面未找到'
      }
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - AI智能记事本`
  } else {
    document.title = 'AI智能记事本'
  }
  
  next()
})

export default router