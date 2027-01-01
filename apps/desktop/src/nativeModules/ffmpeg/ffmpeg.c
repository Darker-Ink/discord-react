/*
 * Discord's voice module for Windows needs an ffmpeg.dll with three functions that Electron's own doesn't have. This is
 * a library with that name next to the module: it has the three, and hands everything else on to Electron's
 * (`ffmpeg.def`), which is beside it as electron_ffmpeg.dll. Neither the module nor Electron is changed.
 *
 * `build.sh` makes the files in `win32-x64` and `win32-arm64`.
 */
#include <stddef.h>
#include <stdint.h>

/* As in FFmpeg's libavutil, where they're private. */
typedef struct {
  uint8_t *data;
  size_t size;
  volatile int refcount;
  void (*free)(void *opaque, uint8_t *data);
  void *opaque;
  int flags;
  int flags_internal;
} Buffer;

typedef struct {
  Buffer *buffer;
  uint8_t *data;
  size_t size;
} BufferRef;

enum { IS_FREED_BY_SOMEONE_ELSE = 1 << 1 };

__declspec(dllimport) void *av_malloc(size_t size);
__declspec(dllimport) void av_free(void *pointer);

BufferRef *av_buffer_ref(const BufferRef *from) {
  BufferRef *ref = av_malloc(sizeof(BufferRef));

  if (ref) {
    ref->buffer = from->buffer;
    ref->data = from->data;
    ref->size = from->size;
    __atomic_fetch_add(&from->buffer->refcount, 1, __ATOMIC_SEQ_CST);
  }

  return ref;
}

void av_buffer_unref(BufferRef **ref) {
  if (!ref || !*ref) {
    return;
  }

  Buffer *buffer = (*ref)->buffer;

  av_free(*ref);
  *ref = NULL;

  if (__atomic_fetch_sub(&buffer->refcount, 1, __ATOMIC_SEQ_CST) == 1) {
    /* Freeing the data can free the buffer too. */
    int is_freed = buffer->flags_internal & IS_FREED_BY_SOMEONE_ELSE;

    buffer->free(buffer->opaque, buffer->data);

    if (!is_freed) {
      av_free(buffer);
    }
  }
}

/* Only asked for Windows' own H264 decoder, which Electron's FFmpeg doesn't have. The module uses another one then. */
const void *avcodec_find_decoder_by_name(const char *name) {
  (void)name;

  return NULL;
}
