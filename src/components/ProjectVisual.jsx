import Figure from './Figure';
import { DRAWINGS } from './drawings';

/**
 * A project shown two ways: the realistic image beside the drawing that explains it.
 * With `original`, the original diagram or screenshot follows, ready to enlarge.
 */
function ProjectVisual({ project, original = false, eager = false, className = '' }) {
  const { showcase, image } = project;
  const Drawing = DRAWINGS[project.drawing];

  return (
    <div className={`grid gap-4 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6 ${className}`}>
      <img
        src={showcase.src}
        alt={showcase.alt}
        width={showcase.width}
        height={showcase.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="aspect-[16/10] w-full rounded-2xl border border-rule object-cover md:aspect-auto md:h-full"
      />
      <div className="flex min-w-0 flex-col justify-center gap-4">
        {Drawing && (
          <div className="grid flex-1 items-center rounded-2xl border border-rule bg-paper-raised p-4 sm:p-8 md:p-3 lg:p-8">
            <Drawing />
          </div>
        )}
        {original && image && <Figure image={image} thumb={Boolean(Drawing)} />}
      </div>
    </div>
  );
}

export default ProjectVisual;
