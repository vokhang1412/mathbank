<template>
  <div class="min-h-screen bg-cyan-50 text-slate-900">
    <div class="flex min-h-screen">
      <aside class="hidden w-72 shrink-0 flex-col border-r border-cyan-100 bg-white/90 lg:flex">
        <div class="border-b border-cyan-100 p-6">
          <div class="flex items-center gap-3">
            <div class="grid h-11 w-11 place-items-center rounded-lg bg-cyan-600 text-white">
              <BookOpen class="h-6 w-6" />
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-cyan-700">Math Bank</p>
              <h1 class="text-lg font-bold text-slate-950">Ngân hàng câu hỏi</h1>
            </div>
          </div>
        </div>

        <nav class="flex-1 space-y-2 overflow-y-auto p-4">
          <button
            type="button"
            class="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-semibold transition"
            :class="isAllScope ? 'bg-cyan-600 text-white shadow-soft' : 'text-slate-700 hover:bg-cyan-50'"
            @click="selectAllQuestions"
          >
            <span>Tất cả câu hỏi</span>
            <span class="rounded bg-white/20 px-2 py-0.5 text-xs">{{ questions.length }}</span>
          </button>

          <section v-for="group in sidebarGroups" :key="group.grade" class="rounded-lg border border-cyan-100 bg-white">
            <button
              type="button"
              class="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left"
              @click="toggleGrade(group.grade)"
            >
              <span class="min-w-0">
                <span class="block truncate text-sm font-bold text-slate-900">{{ group.grade }}</span>
                <span class="block text-xs text-slate-500">{{ group.count }} câu hỏi</span>
              </span>
              <ChevronDown
                class="h-4 w-4 shrink-0 text-cyan-700 transition"
                :class="{ 'rotate-180': expandedGrades.has(group.grade) }"
              />
            </button>

            <div v-show="expandedGrades.has(group.grade)" class="space-y-1 border-t border-cyan-100 p-2">
              <button
                v-for="chapter in group.chapters"
                :key="chapter.name"
                type="button"
                class="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition"
                :class="isActiveScope(group.grade, chapter.name) ? 'bg-cyan-100 font-semibold text-cyan-800' : 'text-slate-600 hover:bg-cyan-50'"
                @click="selectScope(group.grade, chapter.name)"
              >
                <span class="truncate">{{ chapter.name }}</span>
                <span class="ml-2 rounded bg-cyan-50 px-2 py-0.5 text-xs text-cyan-700">{{ chapter.count }}</span>
              </button>
            </div>
          </section>
        </nav>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-20 border-b border-cyan-100 bg-white/90 backdrop-blur">
          <div class="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-sm font-semibold text-cyan-700">{{ activeScopeLabel }}</p>
              <h2 class="mt-1 text-2xl font-bold text-slate-950">Quản lý Ngân hàng Câu hỏi Toán học</h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-md border border-cyan-200 bg-white px-3 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
                @click="fetchQuestions"
              >
                <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': loading }" />
                Làm mới
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-md bg-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-cyan-700"
                @click="openAddModal"
              >
                <Plus class="h-4 w-4" />
                Thêm câu hỏi mới
              </button>
            </div>
          </div>
        </header>

        <main class="flex-1 px-4 py-6 sm:px-6">
          <section class="mb-5 grid gap-3 rounded-lg border border-cyan-100 bg-white p-3 shadow-soft lg:hidden">
            <button
              type="button"
              class="rounded-md px-3 py-2 text-left text-sm font-semibold transition"
              :class="isAllScope ? 'bg-cyan-600 text-white' : 'bg-cyan-50 text-cyan-800'"
              @click="selectAllQuestions"
            >
              Tất cả câu hỏi
            </button>
            <select
              class="w-full rounded-md border border-cyan-200 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              :value="mobileScopeValue"
              @change="selectMobileScope"
            >
              <option value="all">Tất cả khối lớp và chương</option>
              <optgroup v-for="group in sidebarGroups" :key="group.grade" :label="group.grade">
                <option v-for="chapter in group.chapters" :key="`${group.grade}-${chapter.name}`" :value="`${group.grade}|||${chapter.name}`">
                  {{ chapter.name }} ({{ chapter.count }})
                </option>
              </optgroup>
            </select>
          </section>

          <section class="mb-6 rounded-lg border border-cyan-100 bg-white p-4 shadow-soft">
            <div class="grid gap-4 xl:grid-cols-[minmax(240px,1fr)_auto] xl:items-center">
              <label class="relative block">
                <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-700" />
                <input
                  v-model.trim="searchText"
                  type="search"
                  class="w-full rounded-md border border-cyan-200 bg-cyan-50/70 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                  placeholder="Tìm theo nội dung, chương, đáp án hoặc lời giải..."
                />
              </label>

              <div class="flex flex-wrap gap-2">
                <button
                  v-for="tab in questionTabs"
                  :key="tab.value"
                  type="button"
                  class="rounded-md border px-3 py-2 text-sm font-semibold transition"
                  :class="activeType === tab.value ? 'border-cyan-600 bg-cyan-600 text-white' : 'border-cyan-200 bg-white text-cyan-700 hover:bg-cyan-50'"
                  @click="activeType = tab.value"
                >
                  {{ tab.label }}
                </button>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span class="rounded-md bg-cyan-50 px-3 py-1 font-semibold text-cyan-700">{{ filteredQuestions.length }} câu hỏi</span>
              <span v-if="searchText">Đang tìm: "{{ searchText }}"</span>
            </div>
          </section>

          <div v-if="loading" class="grid place-items-center rounded-lg border border-cyan-100 bg-white p-10 text-cyan-700 shadow-soft">
            <Loader2 class="mb-3 h-8 w-8 animate-spin" />
            <p class="font-semibold">Đang tải ngân hàng câu hỏi...</p>
          </div>

          <div v-else-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 p-5 text-rose-700">
            {{ errorMessage }}
          </div>

          <div v-else-if="!filteredQuestions.length" class="rounded-lg border border-dashed border-cyan-200 bg-white p-10 text-center shadow-soft">
            <p class="text-lg font-bold text-slate-900">Chưa có câu hỏi phù hợp</p>
            <p class="mt-2 text-sm text-slate-500">Thử đổi bộ lọc hoặc thêm câu hỏi mới vào ngân hàng.</p>
          </div>

          <section v-else class="grid gap-5">
            <article
              v-for="question in filteredQuestions"
              :key="question.id"
              class="rounded-lg border bg-white p-5 shadow-soft transition"
              :class="cardStateClass(question)"
            >
              <div>
                <div class="min-w-0">
                  <div class="flex flex-col gap-3 border-b border-cyan-100 pb-4 md:flex-row md:items-start md:justify-between">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span class="rounded-md bg-cyan-100 px-2.5 py-1 text-cyan-800">{{ question.grade }}</span>
                        <span class="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">{{ question.chapter }}</span>
                        <span class="rounded-md bg-amber-50 px-2.5 py-1 text-amber-700">{{ typeLabel(question.type) }}</span>
                      </div>
                    </div>
                    <div class="flex shrink-0 flex-wrap items-center gap-2">
                      <div v-if="results[question.id]" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold" :class="resultBadgeClass(question)">
                        <CheckCircle2 v-if="results[question.id].correct" class="h-4 w-4" />
                        <XCircle v-else class="h-4 w-4" />
                        {{ results[question.id].correct ? 'Đúng' : 'Chưa đúng' }}
                      </div>
                      <button type="button" class="grid h-9 w-9 place-items-center rounded-md border border-cyan-200 text-cyan-700 hover:bg-cyan-50" aria-label="Chỉnh sửa bài tập" @click="openEditModal(question)">
                        <Pencil class="h-4 w-4" />
                      </button>
                      <button type="button" class="grid h-9 w-9 place-items-center rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50" aria-label="Xóa bài tập" @click="deleteQuestion(question)">
                        <Trash2 class="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div class="mt-4 grid gap-4 rounded-lg border border-cyan-100 bg-cyan-50/60 p-4" :class="questionImages(question).length ? 'lg:grid-cols-[minmax(0,1fr)_320px]' : ''">
                    <div class="min-w-0 rounded-lg bg-white p-4 text-base leading-7 text-slate-900 ring-1 ring-cyan-100" v-html="renderMath(question.question)"></div>
                    <div v-if="questionImages(question).length" class="grid content-start gap-3">
                      <figure v-for="(image, imageIndex) in questionImages(question)" :key="`${question.id}-image-${imageIndex}`" class="overflow-hidden rounded-lg border border-cyan-100 bg-white">
                        <img :src="image.src" :alt="image.alt || 'Hình minh họa câu hỏi'" class="max-h-80 w-full object-contain" />
                        <figcaption v-if="image.alt" class="border-t border-cyan-100 px-3 py-2 text-xs text-slate-500">
                          {{ image.alt }}
                        </figcaption>
                      </figure>
                    </div>
                  </div>

                  <div class="mt-5">
                    <div v-if="question.type === 'multiple-choice'" class="grid gap-3">
                  <label
                    v-for="option in question.options"
                    :key="option.key"
                    class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition"
                    :class="optionStateClass(question, option)"
                  >
                    <input
                      v-model="responses[question.id]"
                      type="radio"
                      class="mt-1 h-4 w-4 border-cyan-300 text-cyan-600 focus:ring-cyan-500"
                      :name="`answer-${question.id}`"
                      :value="option.key"
                    />
                    <span class="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-white text-sm font-bold text-cyan-700 ring-1 ring-cyan-100">{{ option.key }}</span>
                    <span class="min-w-0 text-sm leading-6 text-slate-800" v-html="renderMath(option.text)"></span>
                  </label>
                </div>

                    <div v-else-if="question.type === 'true-false'" class="grid gap-3">
                  <div
                    v-for="statement in question.statements"
                    :key="statement.key"
                    class="rounded-lg border border-cyan-100 bg-cyan-50/50 p-3"
                  >
                    <div class="mb-3 flex gap-3">
                      <span class="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-white text-sm font-bold text-cyan-700 ring-1 ring-cyan-100">{{ statement.key }}</span>
                      <div class="min-w-0 text-sm leading-6 text-slate-800" v-html="renderMath(statement.text)"></div>
                    </div>
                    <div class="grid grid-cols-2 gap-2 sm:max-w-xs">
                      <label class="flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition" :class="trueFalseStateClass(question, statement, true)">
                        <input
                          v-model="responses[question.id][statement.key]"
                          type="radio"
                          class="h-4 w-4 border-cyan-300 text-cyan-600 focus:ring-cyan-500"
                          :name="`tf-${question.id}-${statement.key}`"
                          :value="true"
                        />
                        Đúng
                      </label>
                      <label class="flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition" :class="trueFalseStateClass(question, statement, false)">
                        <input
                          v-model="responses[question.id][statement.key]"
                          type="radio"
                          class="h-4 w-4 border-cyan-300 text-cyan-600 focus:ring-cyan-500"
                          :name="`tf-${question.id}-${statement.key}`"
                          :value="false"
                        />
                        Sai
                      </label>
                    </div>
                  </div>
                </div>

                    <div v-else-if="question.type === 'short-answer'" class="max-w-xl">
                  <label class="text-sm font-semibold text-slate-700" :for="`short-${question.id}`">Câu trả lời ngắn</label>
                  <input
                    :id="`short-${question.id}`"
                    v-model="responses[question.id]"
                    type="text"
                    inputmode="decimal"
                    class="mt-2 w-full rounded-md border border-cyan-200 bg-cyan-50/70 px-3 py-3 text-sm outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                    placeholder="Nhập số, ví dụ: 1,5 hoặc 1.5"
                  />
                </div>

                    <div v-else class="max-w-3xl">
                  <label class="text-sm font-semibold text-slate-700" :for="`essay-${question.id}`">Bài làm tự luận</label>
                  <textarea
                    :id="`essay-${question.id}`"
                    v-model="responses[question.id]"
                    rows="5"
                    class="mt-2 w-full resize-y rounded-md border border-cyan-200 bg-cyan-50/70 px-3 py-3 text-sm leading-6 outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                    placeholder="Trình bày bài làm. Hệ thống sẽ đối chiếu theo đáp án mẫu hoặc từ khóa chính..."
                  ></textarea>
                </div>
                  </div>

                  <div class="mt-5 flex flex-col gap-3 border-t border-cyan-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div class="min-h-6 text-sm font-semibold" :class="results[question.id]?.correct ? 'text-emerald-700' : 'text-rose-700'">
                      {{ results[question.id]?.message || '' }}
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button
                        v-if="hasSolution(question)"
                        type="button"
                        class="inline-flex items-center justify-center gap-2 rounded-md border border-cyan-200 bg-white px-4 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
                        @click="toggleSolution(question.id)"
                      >
                        {{ solutionOpen[question.id] ? 'Ẩn lời giải' : 'Xem lời giải' }}
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
                        @click="checkAnswer(question)"
                      >
                        <CheckCircle2 class="h-4 w-4" />
                        Kiểm tra đáp án
                      </button>
                    </div>
                  </div>

                  <div v-if="hasSolution(question)" v-show="solutionOpen[question.id]" class="mt-4 rounded-lg border border-cyan-100 bg-cyan-50 p-4">
                    <p class="mb-2 text-sm font-bold text-cyan-800">Lời giải chi tiết</p>
                    <div class="text-sm leading-7 text-slate-800" v-html="renderMath(question.solution)"></div>
                    <div v-if="question.type === 'essay' && question.correctAnswer" class="mt-4 rounded-md bg-white p-3">
                      <p class="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Đáp án mẫu</p>
                      <div class="text-sm leading-7 text-slate-800" v-html="renderMath(question.correctAnswer)"></div>
                    </div>
                  </div>
                </div>

              </div>
            </article>
          </section>
        </main>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 z-40 grid place-items-center bg-slate-950/50 px-4 py-6" @click.self="closeAddModal">
      <form class="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white shadow-soft" @submit.prevent="submitQuestion">
        <div class="sticky top-0 z-10 flex items-center justify-between border-b border-cyan-100 bg-white px-5 py-4">
          <div>
            <p class="text-sm font-semibold text-cyan-700">{{ editingQuestionId ? 'Cập nhật dữ liệu' : 'Tạo dữ liệu mới' }}</p>
            <h3 class="text-xl font-bold text-slate-950">{{ editingQuestionId ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới' }}</h3>
          </div>
          <button type="button" class="grid h-9 w-9 place-items-center rounded-md border border-cyan-100 text-slate-600 hover:bg-cyan-50" @click="closeAddModal" aria-label="Đóng modal">
            <X class="h-5 w-5" />
          </button>
        </div>

        <div class="grid gap-5 p-5">
          <div v-if="formMessage" class="rounded-md border px-4 py-3 text-sm font-semibold" :class="formMessageType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'">
            {{ formMessage }}
          </div>

          <div class="grid gap-4 md:grid-cols-3">
            <label class="block">
              <span class="text-sm font-semibold text-slate-700">Lớp</span>
              <select v-model="form.gradeChoice" class="mt-2 w-full rounded-md border border-cyan-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" @change="handleGradeChoiceChange">
                <option v-for="grade in gradeOptions" :key="grade" :value="grade">{{ grade }}</option>
                <option :value="OTHER_VALUE">Lớp khác</option>
              </select>
              <input v-if="form.gradeChoice === OTHER_VALUE" v-model.trim="form.customGrade" required class="mt-2 w-full rounded-md border border-cyan-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Nhập tên lớp mới" />
            </label>
            <label class="block">
              <span class="text-sm font-semibold text-slate-700">Chương</span>
              <select v-model="form.chapterChoice" class="mt-2 w-full rounded-md border border-cyan-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100">
                <option value="" disabled>Chọn chương</option>
                <option v-for="chapter in chapterOptions" :key="chapter" :value="chapter">{{ chapter }}</option>
                <option :value="OTHER_VALUE">Chương khác</option>
              </select>
              <input v-if="form.chapterChoice === OTHER_VALUE" v-model.trim="form.customChapter" required class="mt-2 w-full rounded-md border border-cyan-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Nhập tên chương mới" />
            </label>
            <label class="block">
              <span class="text-sm font-semibold text-slate-700">Dạng câu hỏi</span>
              <select v-model="form.type" class="mt-2 w-full rounded-md border border-cyan-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" @change="resetAnswerFields">
                <option value="multiple-choice">Trắc nghiệm khách quan</option>
                <option value="true-false">Đúng/Sai</option>
                <option value="short-answer">Trả lời ngắn</option>
              </select>
            </label>
          </div>

          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Nội dung câu hỏi</span>
            <textarea v-model.trim="form.question" required rows="5" class="mt-2 w-full resize-y rounded-md border border-cyan-200 px-3 py-3 text-sm leading-6 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Có thể nhập LaTeX, ví dụ: Tính $\\int_0^1 2x\\,dx$"></textarea>
          </label>

          <section class="rounded-lg border border-cyan-100 bg-cyan-50/60 p-4">
            <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 class="font-bold text-slate-900">Ảnh minh họa</h4>
                <p class="text-sm text-slate-500">Ảnh sẽ được lưu dạng data URL trong `questions.json`, phù hợp để chạy hoàn toàn local.</p>
              </div>
              <label class="inline-flex cursor-pointer items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-cyan-700 ring-1 ring-cyan-200 hover:bg-cyan-50">
                <ImagePlus class="h-4 w-4" />
                Chọn ảnh
                <input type="file" accept="image/*" multiple class="sr-only" @change="handleImageUpload" />
              </label>
            </div>
            <div v-if="form.images.length" class="grid gap-3 md:grid-cols-2">
              <div v-for="(image, imageIndex) in form.images" :key="image.localId" class="grid gap-3 rounded-lg border border-cyan-100 bg-white p-3">
                <img :src="image.src" :alt="image.alt || 'Ảnh minh họa mới'" class="h-40 w-full rounded-lg bg-cyan-50 object-contain" />
                <label class="block">
                  <span class="text-sm font-semibold text-slate-700">Mô tả ảnh</span>
                  <input v-model.trim="image.alt" class="mt-2 w-full rounded-md border border-cyan-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Ví dụ: Đồ thị parabol" />
                </label>
                <button type="button" class="inline-flex w-fit items-center gap-2 rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50" @click="removeImage(imageIndex)">
                  <Trash2 class="h-4 w-4" />
                  Xóa ảnh
                </button>
              </div>
            </div>
          </section>

          <section v-if="form.type === 'multiple-choice'" class="rounded-lg border border-cyan-100 p-4">
            <div class="mb-3 flex items-center justify-between gap-3">
              <h4 class="font-bold text-slate-900">Các tùy chọn đáp án</h4>
              <button type="button" class="rounded-md border border-cyan-200 px-3 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50" @click="addOption">Thêm lựa chọn</button>
            </div>
            <div class="grid gap-3">
              <div v-for="(option, index) in form.options" :key="option.localId" class="grid gap-3 rounded-md bg-cyan-50/70 p-3 md:grid-cols-[70px,1fr,120px,auto] md:items-center">
                <input v-model.trim="option.key" required class="rounded-md border border-cyan-200 px-3 py-2 text-sm font-bold outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="A" />
                <input v-model.trim="option.text" required class="rounded-md border border-cyan-200 px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Nội dung đáp án, có thể chứa $LaTeX$" />
                <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input v-model="form.correctAnswer" type="radio" class="h-4 w-4 border-cyan-300 text-cyan-600 focus:ring-cyan-500" name="correct-option" :value="option.key" />
                  Đáp án đúng
                </label>
                <button type="button" class="grid h-9 w-9 place-items-center rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50" :disabled="form.options.length <= 2" @click="removeOption(index)" aria-label="Xóa lựa chọn">
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          <section v-else-if="form.type === 'true-false'" class="rounded-lg border border-cyan-100 p-4">
            <div class="mb-3 flex items-center justify-between gap-3">
              <h4 class="font-bold text-slate-900">Các mệnh đề đúng/sai</h4>
              <button type="button" class="rounded-md border border-cyan-200 px-3 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50" @click="addStatement">Thêm mệnh đề</button>
            </div>
            <div class="grid gap-3">
              <div v-for="(statement, index) in form.statements" :key="statement.localId" class="grid gap-3 rounded-md bg-cyan-50/70 p-3 md:grid-cols-[70px,1fr,140px,auto] md:items-center">
                <input v-model.trim="statement.key" required class="rounded-md border border-cyan-200 px-3 py-2 text-sm font-bold outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="a" />
                <input v-model.trim="statement.text" required class="rounded-md border border-cyan-200 px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Nội dung mệnh đề, có thể chứa $LaTeX$" />
                <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input v-model="statement.correct" type="checkbox" class="h-4 w-4 rounded border-cyan-300 text-cyan-600 focus:ring-cyan-500" />
                  Là mệnh đề đúng
                </label>
                <button type="button" class="grid h-9 w-9 place-items-center rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50" :disabled="form.statements.length <= 1" @click="removeStatement(index)" aria-label="Xóa mệnh đề">
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          <section v-else-if="form.type === 'short-answer'" class="rounded-lg border border-cyan-100 p-4">
            <label class="block">
              <span class="text-sm font-semibold text-slate-700">Đáp án đúng</span>
              <input v-model.trim="form.correctAnswer" required inputmode="decimal" class="mt-2 w-full rounded-md border border-cyan-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Có thể nhập nhiều số, ngăn cách bằng dấu |. Ví dụ: 1,5 | 1.5" />
            </label>
          </section>

          <section v-else class="rounded-lg border border-cyan-100 p-4">
            <div class="grid gap-4 md:grid-cols-2">
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">Đáp án mẫu</span>
                <textarea v-model.trim="form.correctAnswer" required rows="4" class="mt-2 w-full resize-y rounded-md border border-cyan-200 px-3 py-3 text-sm leading-6 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Nhập đáp án mẫu, có thể chứa $LaTeX$"></textarea>
              </label>
              <label class="block">
                <span class="text-sm font-semibold text-slate-700">Từ khóa chấm nhanh</span>
                <textarea v-model.trim="form.correctKeywords" rows="4" class="mt-2 w-full resize-y rounded-md border border-cyan-200 px-3 py-3 text-sm leading-6 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Ví dụ: pytago; 5; căn bậc hai"></textarea>
              </label>
            </div>
          </section>

          <label class="block">
            <span class="text-sm font-semibold text-slate-700">Lời giải chi tiết <span class="font-normal text-slate-500">(tùy chọn)</span></span>
            <textarea v-model.trim="form.solution" rows="5" class="mt-2 w-full resize-y rounded-md border border-cyan-200 px-3 py-3 text-sm leading-6 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100" placeholder="Giải thích chi tiết, có thể chứa $LaTeX$ (để trống nếu không cần)"></textarea>
          </label>
        </div>

        <div class="sticky bottom-0 flex flex-col gap-2 border-t border-cyan-100 bg-white px-5 py-4 sm:flex-row sm:justify-end">
          <button type="button" class="rounded-md border border-cyan-200 px-4 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50" @click="closeAddModal">Hủy</button>
          <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-600 px-5 py-2 text-sm font-semibold text-white hover:bg-cyan-700" :disabled="submitting">
            <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
            {{ editingQuestionId ? 'Cập nhật câu hỏi' : 'Lưu câu hỏi' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import katex from "katex";
import { computed, onMounted, reactive, ref } from "vue";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  XCircle
} from "@lucide/vue";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api/questions";
const OTHER_VALUE = "__other__";
const DEFAULT_GRADES = ["Lớp 10", "Lớp 11", "Lớp 12"];

const questionTabs = [
  { value: "all", label: "Tất cả" },
  { value: "multiple-choice", label: "Trắc nghiệm" },
  { value: "true-false", label: "Đúng/Sai" },
  { value: "short-answer", label: "Trả lời ngắn" }
];

const questions = ref([]);
const loading = ref(false);
const errorMessage = ref("");
const searchText = ref("");
const activeType = ref("all");
const selectedGrade = ref("all");
const selectedChapter = ref("all");
const expandedGrades = ref(new Set());
const responses = reactive({});
const results = reactive({});
const solutionOpen = reactive({});
const showModal = ref(false);
const submitting = ref(false);
const formMessage = ref("");
const formMessageType = ref("success");
const editingQuestionId = ref("");

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const defaultOptions = () => [
  { localId: makeId(), key: "A", text: "" },
  { localId: makeId(), key: "B", text: "" },
  { localId: makeId(), key: "C", text: "" },
  { localId: makeId(), key: "D", text: "" }
];

const defaultStatements = () => [
  { localId: makeId(), key: "a", text: "", correct: true },
  { localId: makeId(), key: "b", text: "", correct: false },
  { localId: makeId(), key: "c", text: "", correct: true },
  { localId: makeId(), key: "d", text: "", correct: false }
];

const blankForm = () => ({
  gradeChoice: "Lớp 10",
  customGrade: "",
  chapterChoice: "",
  customChapter: "",
  type: "multiple-choice",
  question: "",
  options: defaultOptions(),
  statements: defaultStatements(),
  correctAnswer: "A",
  correctKeywords: "",
  solution: "",
  images: []
});

const form = reactive(blankForm());

const sidebarGroups = computed(() => {
  const map = new Map();

  questions.value.forEach((question) => {
    if (!map.has(question.grade)) {
      map.set(question.grade, new Map());
    }

    const chapters = map.get(question.grade);
    chapters.set(question.chapter, (chapters.get(question.chapter) || 0) + 1);
  });

  return Array.from(map.entries()).map(([grade, chapters]) => ({
    grade,
    count: Array.from(chapters.values()).reduce((sum, count) => sum + count, 0),
    chapters: Array.from(chapters.entries()).map(([name, count]) => ({ name, count }))
  }));
});

const gradeOptions = computed(() => {
  const grades = new Set(DEFAULT_GRADES);
  questions.value.forEach((question) => {
    if (question.grade) grades.add(question.grade);
  });
  return Array.from(grades);
});

const chapterOptions = computed(() => {
  const selectedGrade = resolveGrade();
  const chapters = new Set();

  questions.value.forEach((question) => {
    if (!selectedGrade || question.grade === selectedGrade) {
      chapters.add(question.chapter);
    }
  });

  return Array.from(chapters).filter(Boolean);
});

const isAllScope = computed(() => selectedGrade.value === "all" && selectedChapter.value === "all");

const activeScopeLabel = computed(() => {
  if (isAllScope.value) return "Tất cả khối lớp";
  return `${selectedGrade.value} / ${selectedChapter.value}`;
});

const mobileScopeValue = computed(() => {
  if (isAllScope.value) return "all";
  return `${selectedGrade.value}|||${selectedChapter.value}`;
});

const filteredQuestions = computed(() => {
  const keyword = normalizeText(searchText.value);

  return questions.value.filter((question) => {
    const matchesType = activeType.value === "all" || question.type === activeType.value;
    const matchesScope =
      isAllScope.value || (question.grade === selectedGrade.value && question.chapter === selectedChapter.value);
    const searchable = normalizeText(
      [
        question.grade,
        question.chapter,
        typeLabel(question.type),
        question.question,
        question.solution,
        JSON.stringify(question.options || []),
        JSON.stringify(question.statements || [])
      ].join(" ")
    );

    return matchesType && matchesScope && (!keyword || searchable.includes(keyword));
  });
});

async function fetchQuestions() {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Không thể tải dữ liệu từ API.");
    }

    questions.value = await response.json();
    initializeQuestionState();
    openFirstGrade();
  } catch (error) {
    errorMessage.value = "Không thể kết nối backend. Hãy đảm bảo server Express đang chạy ở cổng 3000.";
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function initializeQuestionState() {
  questions.value.forEach((question) => {
    if (responses[question.id] === undefined) {
      responses[question.id] = question.type === "true-false" ? {} : "";
    }

    if (question.type === "true-false") {
      question.statements?.forEach((statement) => {
        if (responses[question.id][statement.key] === undefined) {
          responses[question.id][statement.key] = null;
        }
      });
    }

    if (solutionOpen[question.id] === undefined) {
      solutionOpen[question.id] = false;
    }
  });
}

function openFirstGrade() {
  if (expandedGrades.value.size || !sidebarGroups.value.length) return;
  expandedGrades.value = new Set([sidebarGroups.value[0].grade]);
}

function toggleGrade(grade) {
  const next = new Set(expandedGrades.value);
  if (next.has(grade)) {
    next.delete(grade);
  } else {
    next.add(grade);
  }
  expandedGrades.value = next;
}

function selectAllQuestions() {
  selectedGrade.value = "all";
  selectedChapter.value = "all";
}

function selectScope(grade, chapter) {
  selectedGrade.value = grade;
  selectedChapter.value = chapter;
}

function selectMobileScope(event) {
  const value = event.target.value;
  if (value === "all") {
    selectAllQuestions();
    return;
  }

  const [grade, chapter] = value.split("|||");
  selectScope(grade, chapter);
}

function isActiveScope(grade, chapter) {
  return selectedGrade.value === grade && selectedChapter.value === chapter;
}

function typeLabel(type) {
  return (
    {
      "multiple-choice": "Trắc nghiệm khách quan",
      "true-false": "Đúng/Sai",
      "short-answer": "Trả lời ngắn",
      essay: "Tự luận"
    }[type] || "Khác"
  );
}

function questionImages(question) {
  if (Array.isArray(question.images) && question.images.length) {
    return question.images.filter((image) => image?.src);
  }

  if (question.image) {
    return [
      {
        src: question.image,
        alt: question.imageAlt || "",
        name: question.imageName || ""
      }
    ];
  }

  return [];
}

function checkAnswer(question) {
  const response = responses[question.id];
  const missingMessage = "Bạn cần nhập hoặc chọn đầy đủ đáp án trước khi kiểm tra.";

  if (!hasAnswer(question, response)) {
    results[question.id] = { correct: false, message: missingMessage };
    solutionOpen[question.id] = false;
    return;
  }

  let correct = false;

  if (question.type === "multiple-choice") {
    correct = String(response) === String(question.correctAnswer);
  }

  if (question.type === "true-false") {
    correct = question.statements.every((statement) => response[statement.key] === Boolean(statement.correct));
  }

  if (question.type === "short-answer") {
    const acceptedAnswers = Array.isArray(question.correctAnswer) ? question.correctAnswer : String(question.correctAnswer).split("|");
    const responseNumber = parseDecimalAnswer(response);

    correct = acceptedAnswers.some((answer) => {
      const answerNumber = parseDecimalAnswer(answer);

      if (responseNumber !== null && answerNumber !== null) {
        return Math.abs(responseNumber - answerNumber) <= 1e-9;
      }

      return normalizeAnswer(response) === normalizeAnswer(answer);
    });
  }

  if (question.type === "essay") {
    const keywords = Array.isArray(question.correctKeywords) ? question.correctKeywords.filter(Boolean) : [];
    if (keywords.length) {
      const normalizedResponse = normalizeText(response);
      correct = keywords.every((keyword) => normalizedResponse.includes(normalizeText(keyword)));
    } else {
      correct = normalizeAnswer(response) === normalizeAnswer(question.correctAnswer);
    }
  }

  const hasDetailedSolution = hasSolution(question);
  results[question.id] = {
    correct,
    message: correct
      ? hasDetailedSolution
        ? "Chính xác. Lời giải đã được mở để bạn đối chiếu."
        : "Chính xác."
      : hasDetailedSolution
        ? "Chưa đúng. Xem lời giải chi tiết bên dưới để rà lại."
        : "Chưa đúng."
  };
  if (hasDetailedSolution) {
    solutionOpen[question.id] = true;
  }
}

function hasAnswer(question, response) {
  if (question.type === "true-false") {
    return question.statements.every((statement) => response?.[statement.key] !== null && response?.[statement.key] !== undefined);
  }

  return String(response ?? "").trim().length > 0;
}

function hasSolution(question) {
  return Boolean(String(question?.solution ?? "").trim());
}

function toggleSolution(questionId) {
  solutionOpen[questionId] = !solutionOpen[questionId];
}

function cardStateClass(question) {
  const result = results[question.id];
  if (!result) return "border-cyan-100";
  return result.correct ? "border-emerald-300" : "border-rose-300";
}

function resultBadgeClass(question) {
  return results[question.id]?.correct ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700";
}

function optionStateClass(question, option) {
  const result = results[question.id];
  const selected = responses[question.id] === option.key;
  const correct = String(option.key) === String(question.correctAnswer);

  if (result && correct) return "border-emerald-300 bg-emerald-50";
  if (result && selected && !correct) return "border-rose-300 bg-rose-50";
  if (selected) return "border-cyan-500 bg-cyan-50";
  return "border-cyan-100 bg-white hover:border-cyan-300 hover:bg-cyan-50/70";
}

function trueFalseStateClass(question, statement, value) {
  const result = results[question.id];
  const selected = responses[question.id]?.[statement.key] === value;
  const correctChoice = Boolean(statement.correct) === value;

  if (result && correctChoice) return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (result && selected && !correctChoice) return "border-rose-300 bg-rose-50 text-rose-700";
  if (selected) return "border-cyan-500 bg-white text-cyan-700";
  return "border-cyan-100 bg-white text-slate-700 hover:bg-cyan-50";
}

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function normalizeAnswer(value) {
  return normalizeText(value)
    .replace(/\s+/g, "")
    .replace(/[{}$\\]/g, "");
}

function parseDecimalAnswer(value) {
  const raw = String(value ?? "")
    .trim()
    .replace(/\s+/g, "")
    .replace(/,/g, ".");

  if (!raw || !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) {
    return null;
  }

  const number = Number.parseFloat(raw);
  return Number.isFinite(number) ? number : null;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderMath(value) {
  const text = String(value ?? "");
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g);

  return parts
    .map((part) => {
      if (!part) return "";

      const isBlock = part.startsWith("$$") || part.startsWith("\\[");
      const isInline = part.startsWith("$") || part.startsWith("\\(");

      if (!isBlock && !isInline) {
        return escapeHtml(part).replace(/\n/g, "<br />");
      }

      const expression = part
        .replace(/^\$\$|\$\$$/g, "")
        .replace(/^\\\[|\\\]$/g, "")
        .replace(/^\$|\$$/g, "")
        .replace(/^\\\(|\\\)$/g, "");

      try {
        return katex.renderToString(expression, {
          displayMode: isBlock,
          throwOnError: false,
          strict: "ignore"
        });
      } catch {
        return `<span class="text-rose-700">${escapeHtml(part)}</span>`;
      }
    })
    .join("");
}

function openAddModal() {
  Object.assign(form, blankForm());
  editingQuestionId.value = "";
  formMessage.value = "";
  showModal.value = true;
}

function openEditModal(question) {
  const nextForm = blankForm();
  const images = questionImages(question).map((image) => ({
    localId: makeId(),
    src: image.src,
    alt: image.alt || "",
    name: image.name || ""
  }));

  Object.assign(form, {
    ...nextForm,
    type: question.type,
    question: question.question || "",
    solution: question.solution || "",
    options: (question.options || []).map((option) => ({ ...option, localId: makeId() })),
    statements: (question.statements || []).map((statement) => ({ ...statement, localId: makeId() })),
    correctAnswer: Array.isArray(question.correctAnswer) ? question.correctAnswer.join(" | ") : question.correctAnswer || "",
    correctKeywords: Array.isArray(question.correctKeywords) ? question.correctKeywords.join("; ") : "",
    images
  });

  setGradeChoice(question.grade);
  setChapterChoice(question.chapter);

  if (form.type === "multiple-choice" && !form.options.length) form.options = defaultOptions();
  if (form.type === "true-false" && !form.statements.length) form.statements = defaultStatements();

  editingQuestionId.value = question.id;
  formMessage.value = "";
  showModal.value = true;
}

function closeAddModal() {
  if (submitting.value) return;
  showModal.value = false;
}

function setGradeChoice(grade) {
  if (gradeOptions.value.includes(grade)) {
    form.gradeChoice = grade;
    form.customGrade = "";
  } else {
    form.gradeChoice = OTHER_VALUE;
    form.customGrade = grade || "";
  }
}

function setChapterChoice(chapter) {
  if (chapterOptions.value.includes(chapter)) {
    form.chapterChoice = chapter;
    form.customChapter = "";
  } else {
    form.chapterChoice = OTHER_VALUE;
    form.customChapter = chapter || "";
  }
}

function resolveGrade() {
  return form.gradeChoice === OTHER_VALUE ? form.customGrade.trim() : form.gradeChoice;
}

function resolveChapter() {
  return form.chapterChoice === OTHER_VALUE ? form.customChapter.trim() : form.chapterChoice;
}

function handleGradeChoiceChange() {
  form.chapterChoice = "";
  form.customChapter = "";
}

function resetAnswerFields() {
  form.options = defaultOptions();
  form.statements = defaultStatements();
  form.correctAnswer = form.type === "multiple-choice" ? "A" : "";
  form.correctKeywords = "";
}

function addOption() {
  const key = String.fromCharCode(65 + form.options.length);
  form.options.push({ localId: makeId(), key, text: "" });
}

function removeOption(index) {
  if (form.options.length <= 2) return;
  const removed = form.options.splice(index, 1)[0];
  if (form.correctAnswer === removed.key) {
    form.correctAnswer = form.options[0]?.key || "";
  }
}

function addStatement() {
  const key = String.fromCharCode(97 + form.statements.length);
  form.statements.push({ localId: makeId(), key, text: "", correct: false });
}

function removeStatement(index) {
  if (form.statements.length <= 1) return;
  form.statements.splice(index, 1);
}

function handleImageUpload(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;

  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      form.images.push({
        localId: makeId(),
        src: String(reader.result || ""),
        alt: "",
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  });
  event.target.value = "";
}

function removeImage(index) {
  form.images.splice(index, 1);
}

function buildPayload() {
  const payload = {
    grade: resolveGrade(),
    chapter: resolveChapter(),
    type: form.type,
    question: form.question,
    solution: form.solution,
    images: form.images.map((image) => ({
      src: image.src,
      alt: image.alt || "",
      name: image.name || ""
    }))
  };

  if (form.type === "multiple-choice") {
    payload.options = form.options.map((option) => ({
      key: option.key.trim(),
      text: option.text.trim()
    }));
    payload.statements = [];
    payload.correctAnswer = form.correctAnswer;
  }

  if (form.type === "true-false") {
    payload.options = [];
    payload.statements = form.statements.map((statement) => ({
      key: statement.key.trim(),
      text: statement.text.trim(),
      correct: Boolean(statement.correct)
    }));
    payload.correctAnswer = "";
  }

  if (form.type === "short-answer") {
    payload.options = [];
    payload.statements = [];
    payload.correctAnswer = form.correctAnswer
      .split("|")
      .map((answer) => answer.trim())
      .filter(Boolean);
  }

  if (form.type === "essay") {
    payload.options = [];
    payload.statements = [];
    payload.correctAnswer = form.correctAnswer;
    payload.correctKeywords = form.correctKeywords
      .split(/[;,]/)
      .map((keyword) => keyword.trim())
      .filter(Boolean);
  }

  return payload;
}

async function submitQuestion() {
  formMessage.value = "";
  submitting.value = true;

  try {
    const endpoint = editingQuestionId.value ? `${API_URL}/${editingQuestionId.value}` : API_URL;
    const response = await fetch(endpoint, {
      method: editingQuestionId.value ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload())
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Không thể lưu câu hỏi.");
    }

    await fetchQuestions();
    formMessageType.value = "success";
    formMessage.value = editingQuestionId.value ? "Đã cập nhật câu hỏi." : "Đã lưu câu hỏi mới.";
    showModal.value = false;
  } catch (error) {
    formMessageType.value = "error";
    formMessage.value = error.message || "Có lỗi khi lưu câu hỏi.";
  } finally {
    submitting.value = false;
  }
}

async function deleteQuestion(question) {
  const confirmed = window.confirm(`Xóa bài tập này khỏi ngân hàng câu hỏi?\n\n${question.grade} - ${question.chapter}`);
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_URL}/${question.id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || "Không thể xóa câu hỏi.");
    }

    delete responses[question.id];
    delete results[question.id];
    delete solutionOpen[question.id];
    await fetchQuestions();
  } catch (error) {
    errorMessage.value = error.message || "Có lỗi khi xóa câu hỏi.";
  }
}

onMounted(fetchQuestions);
</script>
